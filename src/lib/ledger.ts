import type { APIContext } from 'astro';
import { ApiError } from './api';
import { fromBase64, toBase64 } from './base64';
import { clearPagesNow } from './catalog';
import { env } from './env';
import { phonesIn, plainFields } from './firestore';
import { lockText, unlockText } from './locked';
import { staffSecret } from './staff';
import { DbError, isConfigured, remove, rpc, select, update, upsert } from './supabase';
import type { Receipt } from './types';

/**
 * The phones of the shop's money ledger. That is a system of its own, on Firebase, with every phone and its IMEI: docs/ledger-link.md.
 *
 * The site is an employee there, with a login of its own that may see the phones in stock, without what they cost. It only reads.
 * The owner of the ledger decides in the ledger what this login may do, and can switch it off there at any moment.
 */

/** Why the ledger did not show its phones. The desk has a sentence for each: src/islands/DeskLedger.tsx. */
export type Trouble = 'no_answer' | 'signed_out' | 'not_verified' | 'not_added' | 'not_allowed' | 'no_list';
class LedgerError extends Error { constructor(readonly trouble: Trouble, detail = '') { super(detail || trouble); } }

interface Link { email: string; project: { key: string; id: string }; token: string; rev: number; looked_at: string | null; tried_at: string; problem: Trouble | null }
/** What the desk shows about it. The email and what it takes to sign in stay with the owner and with the Worker. */
export interface LedgerState { email?: string; lookedAt: string | null; problem: Trouble | null }

export const ledgerOn = () => Boolean(env.LEDGER_URL && URL.canParse(env.LEDGER_URL) && isConfigured());
const home = () => new URL(env.LEDGER_URL!).origin;
/** On a computer without internet, the tests put a stand-in for all of Google at one address. */
const google = (host: string) => (home().startsWith('http://127.0.0.1') ? `${home()}/${host}` : `https://${host}`);
const auth = 'identitytoolkit.googleapis.com/v1/accounts';

/** One question to Firebase. `code` is Google's own word for what went wrong, like EMAIL_EXISTS. */
class Refused extends Error { constructor(readonly code: string, readonly status: number) { super(`${status} ${code}`); } }
async function ask<T>(url: string, patience: AbortSignal, init: RequestInit = {}): Promise<T> {
  let res: Response, answer: { error?: { message?: string; status?: string } } | null;
  try {
    res = await fetch(url, { ...init, headers: { Referer: `${home()}/`, ...(init.headers as Record<string, string>) }, signal: patience });
    answer = await res.json();
  } catch (error) {
    throw new LedgerError('no_answer', (error as Error).name);
  }
  if (!res.ok || !answer) throw new Refused(answer?.error?.status && !/^[A-Z_]+( |$)/.test(answer.error.message ?? '') ? answer.error.status : (answer?.error?.message ?? '').split(' ')[0], res.status);
  return answer as T;
}
const post = (body: object): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const within = (seconds: number) => AbortSignal.timeout(seconds * 1000);

const use = 'ledger login';
/** The login itself. It only ever exists here and locked in the database. */
interface Login { refresh: string; password: string }
const openLogin = async (link: Link): Promise<Login> => {
  const text = await unlockText(link.token, staffSecret(), use);
  if (!text) throw new LedgerError('signed_out', 'the login cannot be opened with this secret');
  return JSON.parse(text);
};

/** A pass from Google is good for an hour, so not every look needs a new one. */
let pass: { for: string; id: string; until: number } | null = null;
async function signIn(link: Link, patience: AbortSignal): Promise<string> {
  const { refresh } = await openLogin(link);
  try {
    const got = await ask<{ id_token: string; expires_in: string }>(`${google('securetoken.googleapis.com')}/v1/token?key=${encodeURIComponent(link.project.key)}`, patience,
      { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }).toString() });
    pass = { for: link.token, id: got.id_token, until: Date.now() + (Number(got.expires_in) - 300) * 1000 };
    return got.id_token;
  } catch (error) {
    pass = null;
    if (error instanceof Refused && /^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_GRANT)/.test(error.code)) throw new LedgerError('signed_out', error.code);
    throw error;
  }
}
/** Google signed it and it came straight from there, so it only has to be read. */
const saysOf = (id: string): { email_verified?: boolean } => { try { return JSON.parse(new TextDecoder().decode(fromBase64(id.split('.')[1]))); } catch { return {}; } };

/** Asks the ledger for its phones, and finds out what is missing when it says no. */
async function read(link: Link, patience: AbortSignal) {
  const document = (path: string, id: string) => ask<object>(`${google('firestore.googleapis.com')}/v1/projects/${encodeURIComponent(link.project.id)}/databases/(default)/documents/${path}`, patience, { headers: { Authorization: `Bearer ${id}` } });
  let id = pass && pass.for === link.token && pass.until > Date.now() ? pass.id : null;
  for (;;) {
    const fresh = !id;
    id ??= await signIn(link, patience);
    try {
      const found = phonesIn(await document('staffView/phones', id));
      if (!found) throw new LedgerError('no_answer', 'the list of phones looks different now');
      return found;
    } catch (error) {
      if (!(error instanceof Refused) || ![401, 403, 404].includes(error.status)) throw error;
      // The pass can be from before the email was confirmed, or from before the owner changed something.
      if (!fresh) { id = null; continue; }
      if (error.status === 404) throw new LedgerError('no_list');
      if (saysOf(id).email_verified === false) throw new LedgerError('not_verified');
      const me = await document(`staff/${encodeURIComponent(link.email)}`, id).then((d) => plainFields((d as { fields?: object }).fields), (e) => { if (e instanceof Refused && (e.status === 404 || e.status === 403)) return null; throw e; });
      throw new LedgerError(me ? 'not_allowed' : 'not_added');
    }
  }
}

const current = async () => (await select<Link>('ledger_link?select=email,project,token,rev,looked_at,tried_at,problem'))[0] ?? null;

/**
 * Looks at the ledger, and tells the database what it has now. `every` is how many seconds have to lie between two looks, so many open
 * desks do not each ask. Returns null when nobody has to look, and otherwise why it did not work.
 */
export async function look({ every = 0, seconds = 10 } = {}): Promise<{ problem: Trouble | null } | null> {
  if (!ledgerOn()) return null;
  const now = Date.now();
  // Whoever writes the time down first is the one who looks.
  const [link] = await update<Link>(`ledger_link?tried_at=lte.${new Date(now - every * 1000).toISOString()}`, { tried_at: new Date(now).toISOString() });
  if (!link) return null;
  let found: Awaited<ReturnType<typeof read>>;
  try {
    found = await read(link, within(seconds));
  } catch (error) {
    if (!(error instanceof LedgerError || error instanceof Refused)) throw error;
    const problem = error instanceof LedgerError ? error.trouble : 'no_answer';
    console.error(JSON.stringify({ event: 'ledger_not_read', problem, error: error.message }));
    await update('ledger_link?only_one=is.true', { problem });
    return { problem };
  }
  const { shop } = await rpc<{ shop: boolean }>('ledger_sync', { p_rev: found.rev, p_phones: found.phones });
  if (shop) await clearPagesNow();
  return { problem: null };
}

/** Looks while the desk opens, without making anybody wait. */
export function lookSoon(ctx: APIContext) {
  if (!ledgerOn()) return;
  const work = look({ every: 60 }).catch((error) => console.error(JSON.stringify({ event: 'ledger_failed', error: String(error) })));
  (ctx.locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext?.waitUntil(work);
}

export async function ledgerState(owner: boolean): Promise<LedgerState | null> {
  const link = await current();
  return link && { ...(owner ? { email: link.email } : {}), lookedAt: link.looked_at, problem: link.problem };
}

/** How old, in seconds, what we know of the ledger may be when somebody orders one of its phones: normally, and when it does not answer. */
const FRESH = 60, STILL_GOOD = 1800;

/**
 * Places an order. When it holds a phone of the ledger, the ledger is asked first whether the phone is still there, so one that was sold
 * at the counter a minute ago is not sold again. The database knows which orders those are: see place_order.
 */
export async function placeOrder(order: Record<string, unknown>): Promise<Receipt> {
  if (!ledgerOn()) return rpc<Receipt>('place_order', { p: order });
  try {
    return await rpc<Receipt>('place_order', { p: { ...order, ledger_age: FRESH } });
  } catch (error) {
    if (!(error instanceof DbError && error.reason === 'look_first')) throw error;
  }
  await look({ seconds: 5 });
  return rpc<Receipt>('place_order', { p: { ...order, ledger_age: STILL_GOOD } });
}

// ---------------------------------------------------------------- linking the two

const sentences: [RegExp, number, string, string][] = [
  [/^EMAIL_EXISTS/, 409, 'email_used', 'That email has a login in your ledger already. Use another one, for example with +website2 before the @.'],
  [/^(INVALID_EMAIL|MISSING_EMAIL)/, 422, 'check_fields', 'Check the email address.'],
  [/^TOO_MANY_ATTEMPTS/, 429, 'slow_down', 'Your ledger wants a break after so many tries. Wait a few minutes, then try again.'],
  [/^(OPERATION_NOT_ALLOWED|ADMIN_ONLY_OPERATION|PASSWORD_LOGIN_DISABLED)/, 409, 'closed', 'Your ledger does not take new logins right now. Look in Firebase, under Authentication.'],
];
/** For the owner, who is waiting in front of the form. */
function explain(error: unknown): unknown {
  if (error instanceof Refused) {
    const [, status, code, text] = sentences.find(([test]) => test.test(error.code)) ?? [];
    if (status) return new ApiError(status, code!, text!, ['email_used', 'check_fields'].includes(code!) ? { email: text! } : undefined);
  }
  if (error instanceof Refused || error instanceof LedgerError) {
    console.error(JSON.stringify({ event: 'ledger_link_failed', error: error.message }));
    return error instanceof LedgerError && error.trouble === 'signed_out' ? new ApiError(409, 'signed_out', 'The login does not work any more. Stop the link and start again.')
      : new ApiError(502, 'ledger_away', 'Your ledger did not answer. Try again in a minute.');
  }
  return error;
}

const sendMail = (key: string, idToken: string) => ask(`${google(auth)}:sendOobCode?key=${encodeURIComponent(key)}`, within(8), { ...post({ requestType: 'VERIFY_EMAIL', idToken }), headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': 'en' } });

/** Makes a login for the site in the ledger, and sends the owner the mail that proves the address is theirs. */
export async function startLink(email: string) {
  try {
    const { apiKey, projectId } = await ask<{ apiKey?: string; projectId?: string }>(`${home()}/__/firebase/init.json`, within(8));
    if (!apiKey || !projectId) throw new LedgerError('no_answer', 'the ledger has no settings');
    // A first try that never got finished leaves nothing behind.
    await stopLink();
    // Nobody ever types this one, and it fits every rule a project can have for passwords.
    const password = `${toBase64(crypto.getRandomValues(new Uint8Array(30)))}aA1!`;
    const made = await ask<{ idToken: string; refreshToken: string }>(`${google(auth)}:signUp?key=${encodeURIComponent(apiKey)}`, within(8), post({ email, password, returnSecureToken: true }));
    const token = await lockText(JSON.stringify({ refresh: made.refreshToken, password } satisfies Login), staffSecret(), use);
    await upsert('ledger_link', 'only_one', { only_one: true, email, project: { key: apiKey, id: projectId }, token, rev: 0, looked_at: null, tried_at: new Date().toISOString(), problem: 'not_verified', created_at: new Date().toISOString() });
    await sendMail(apiKey, made.idToken);
  } catch (error) {
    throw explain(error);
  }
}

/** The mail can get lost, or its link too old. */
export async function mailAgain() {
  const link = await current();
  if (!link) throw new DbError('not_found', '', 404);
  try {
    await sendMail(link.project.key, await signIn(link, within(8)));
  } catch (error) {
    throw explain(error);
  }
}

/**
 * Ends the link. Phones that are in the shop stay there, and the shop counts them by itself from then on. The login in the ledger goes
 * too. When the ledger does not answer, it stays behind there and can do nothing, because nobody has its password any more.
 */
export async function stopLink() {
  const link = await current();
  if (!link) return;
  pass = null;
  try {
    const { password } = await openLogin(link);
    const key = encodeURIComponent(link.project.key);
    // Google only deletes a login for somebody who signed in a moment ago.
    const { idToken } = await ask<{ idToken: string }>(`${google(auth)}:signInWithPassword?key=${key}`, within(5), post({ email: link.email, password, returnSecureToken: true }));
    await ask(`${google(auth)}:delete?key=${key}`, within(5), post({ idToken }));
  } catch (error) {
    console.error(JSON.stringify({ event: 'ledger_login_left', error: (error as Error).message }));
  }
  await remove('ledger_link?only_one=is.true');
}
