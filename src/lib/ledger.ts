import type { APIContext } from 'astro';
import { ApiError } from './api';
import { fromBase64, toBase64 } from './base64';
import { clearPagesNow } from './catalog';
import { env } from './env';
import { allowedIn, answersIn, phonesIn, plainFields, requestsFor, type ToSend } from './firestore';
import { lockText, unlockText } from './locked';
import { staffSecret } from './staff';
import { DbError, isConfigured, remove, rpc, select, update, upsert } from './supabase';
import type { Receipt } from './types';

/**
 * The phones of the shop's money ledger. That is a system of its own, on Firebase, with every phone and its IMEI: docs/ledger-link.md.
 *
 * The site is an employee there, with a login of its own that may see the phones in stock, without what they cost. It never changes the books:
 * it asks, like any employee, and nothing counts until the owner says yes in the ledger. What this login may ask for is decided there as well,
 * and it can be switched off there at any moment.
 */

/** Why the ledger did not show its phones. The desk has a sentence for each: src/islands/DeskLedger.tsx. */
export type Trouble = 'no_answer' | 'signed_out' | 'not_verified' | 'not_added' | 'not_allowed' | 'no_list';
class LedgerError extends Error { constructor(readonly trouble: Trouble, detail = '') { super(detail || trouble); } }

interface Link { email: string; project: { key: string; id: string }; token: string; rev: number; looked_at: string | null; tried_at: string; problem: Trouble | null; allowed: string[]; created_at: string }
/** What the desk shows about it. The email and what it takes to sign in stay with the owner and with the Worker. */
export interface LedgerState { email?: string; lookedAt: string | null; problem: Trouble | null; /** What it may ask the ledger to write down: phoneSale, income, expense. */ allowed: string[]; /** Where the ledger opens, for its owner. */ url?: string }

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
const saysOf = (id: string): { email_verified?: boolean; sub?: string } => { try { return JSON.parse(new TextDecoder().decode(fromBase64(id.split('.')[1]))); } catch { return {}; } };

/** The documents of the ledger: their name at Google, and one question about them. */
const inside = (link: Link) => `projects/${encodeURIComponent(link.project.id)}/databases/(default)/documents`;
const firestore = <T>(link: Link, path: string, id: string, patience: AbortSignal, send?: object) => ask<T>(`${google('firestore.googleapis.com')}/v1/${inside(link)}${path}`, patience,
  { ...(send && { method: 'POST', body: JSON.stringify(send) }), headers: { Authorization: `Bearer ${id}`, ...(send && { 'Content-Type': 'application/json' }) } });

/** Asks the ledger for its phones and for what the site may do, and finds out what is missing when it says no. */
async function read(link: Link, patience: AbortSignal) {
  const document = (path: string, id: string) => firestore<object>(link, `/${path}`, id, patience);
  const mine = `staff/${encodeURIComponent(link.email)}`;
  let id = pass && pass.for === link.token && pass.until > Date.now() ? pass.id : null;
  for (;;) {
    const fresh = !id;
    id ??= await signIn(link, patience);
    try {
      const [list, me] = await Promise.all([document('staffView/phones', id), document(mine, id)]);
      const found = phonesIn(list);
      if (!found) throw new LedgerError('no_answer', 'the list of phones looks different now');
      return { ...found, allowed: allowedIn(me), id };
    } catch (error) {
      if (!(error instanceof Refused) || ![401, 403, 404].includes(error.status)) throw error;
      // The pass can be from before the email was confirmed, or from before the owner changed something.
      if (!fresh) { id = null; continue; }
      if (error.status === 404) throw new LedgerError('no_list');
      if (saysOf(id).email_verified === false) throw new LedgerError('not_verified');
      const me = await document(mine, id).then((d) => plainFields((d as { fields?: object }).fields), (e) => { if (e instanceof Refused && (e.status === 404 || e.status === 403)) return null; throw e; });
      throw new LedgerError(me ? 'not_allowed' : 'not_added');
    }
  }
}

const current = async () => (await select<Link>('ledger_link?select=email,project,token,rev,looked_at,tried_at,problem,allowed,created_at'))[0] ?? null;

/**
 * Looks at the ledger, and tells the database what it has now. After that it sends what the ledger should write down, and fetches the answers,
 * unless a customer is waiting (`talk`). `every` is how many seconds have to lie between two looks, so many open desks do not each ask.
 * Returns null when nobody has to look, and otherwise why it did not work.
 */
export async function look({ every = 0, seconds = 10, talk = true } = {}): Promise<{ problem: Trouble | null } | null> {
  if (!ledgerOn()) return null;
  const now = Date.now();
  // Whoever writes the time down first is the one who looks.
  const [link] = await update<Link>(`ledger_link?tried_at=lte.${new Date(now - every * 1000).toISOString()}`, { tried_at: new Date(now).toISOString() });
  if (!link) return null;
  const patience = within(seconds);
  let found: Awaited<ReturnType<typeof read>>;
  try {
    found = await read(link, patience);
  } catch (error) {
    if (!(error instanceof LedgerError || error instanceof Refused)) throw error;
    const problem = error instanceof LedgerError ? error.trouble : 'no_answer';
    console.error(JSON.stringify({ event: 'ledger_not_read', problem, error: error.message }));
    await update('ledger_link?only_one=is.true', { problem });
    return { problem };
  }
  const { shop } = await rpc<{ shop: boolean }>('ledger_sync', { p_rev: found.rev, p_phones: found.phones });
  if (shop) await clearPagesNow();
  if (String([...found.allowed].sort()) !== String([...link.allowed].sort())) await update('ledger_link?only_one=is.true', { allowed: found.allowed });
  // The phones are up to date by now, whatever happens here. A request that did not get through is tried again by itself.
  if (talk) await tell(link, found.id, patience).catch((error) => console.error(JSON.stringify({ event: 'ledger_not_told', error: String(error) })));
  return { problem: null };
}

/** Sends the ledger what is waiting for it, and asks what the owner decided about what is there already. */
async function tell(link: Link, id: string, patience: AbortSignal) {
  const me = { email: link.email, uid: saysOf(id).sub ?? '' };
  const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const [waiting, open] = await Promise.all([
    rpc<ToSend[]>('claim_ledger_requests', { p_limit: 6 }),
    // What the owner still has to decide, and once a day what was approved: an entry can be changed or taken out there later. A login only sees
    // its own requests, so those of an earlier link are left alone.
    select<{ id: string }>(`ledger_requests?select=id&over=is.false&sent_at=gte.${encodeURIComponent(link.created_at)}&or=(status.eq.sent,and(status.eq.approved,checked_at.lt.${since(1)},created_at.gt.${since(35)}))&order=checked_at&limit=100`),
  ]);
  const commit = (list: ToSend[]) => firestore(link, ':commit', id, patience, requestsFor(list, inside(link), me));
  const send = async (r: ToSend) => {
    try {
      await commit([r]);
      return { id: r.id, status: 'sent' };
    } catch (error) {
      if (!(error instanceof Refused)) return { id: r.id, problem: 'no_answer' };
      // It got there the last time, and only the answer was lost.
      if (error.status === 409 || (error.status === 403 && r.again && await firestore(link, `/staffRequests/${r.id}`, id, patience).then(() => true, () => false))) return { id: r.id, status: 'sent' };
      return { id: r.id, problem: error.status === 403 ? 'not_allowed' : 'no_answer' };
    }
  };
  const [sent, answers] = await Promise.all([
    // All of them in one go, because the free plan of the Worker counts every question. The ledger takes all or none, so when it says no,
    // some go by themselves, and only a wrong one stays behind. The rest is up again in five minutes.
    waiting.length ? commit(waiting).then(() => waiting.map((r) => ({ id: r.id, status: 'sent' })), (error) => (error instanceof Refused ? Promise.all(waiting.slice(0, 3).map(send)) : waiting.map((r) => ({ id: r.id, problem: 'no_answer' })))) : [],
    open.length ? firestore<unknown>(link, ':batchGet', id, patience, { documents: open.map((r) => `${inside(link)}/staffRequests/${r.id}`), mask: { fieldPaths: ['status', 'amount', 'receipt.sale.receiptNo'] } }).then(answersIn, (error) => {
      console.error(JSON.stringify({ event: 'ledger_answers_not_read', error: String(error) }));
      return [];
    }) : [],
  ]);
  if (sent.length || answers.length) await rpc('ledger_told', { p: [...sent, ...answers] });
}

/** Looks while the desk opens, without making anybody wait. */
export function lookSoon(ctx: APIContext) {
  if (!ledgerOn()) return;
  const work = look({ every: 60 }).catch((error) => console.error(JSON.stringify({ event: 'ledger_failed', error: String(error) })));
  (ctx.locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext?.waitUntil(work);
}

export async function ledgerState(owner: boolean): Promise<LedgerState | null> {
  const link = await current();
  return link && { ...(owner ? { email: link.email, url: env.LEDGER_URL } : {}), lookedAt: link.looked_at, problem: link.problem, allowed: link.allowed };
}

/** How old, in seconds, what we know of the ledger may be when somebody orders one of its phones: normally, and when it does not answer. */
const FRESH = 60, STILL_GOOD = 1800;

/**
 * Places an order. When it holds a phone of the ledger, the ledger is asked first whether the phone is still there, so one that was sold
 * at the counter a minute ago is not sold again. The database knows which orders those are: see place_order.
 */
export const placeOrder = (order: Record<string, unknown>) => askedFirst<Receipt>('place_order', order);
/** Changes what is in an order. A phone of the ledger that comes in is asked about first as well. */
export const editOrder = (order: Record<string, unknown>) => askedFirst<Receipt>('staff_edit_order', order);

async function askedFirst<T>(name: 'place_order' | 'staff_edit_order', p: Record<string, unknown>): Promise<T> {
  if (!ledgerOn()) return rpc<T>(name, { p });
  try {
    return await rpc<T>(name, { p: { ...p, ledger_age: FRESH } });
  } catch (error) {
    if (!(error instanceof DbError && error.reason === 'look_first')) throw error;
  }
  await look({ seconds: 5, talk: false });
  return rpc<T>(name, { p: { ...p, ledger_age: STILL_GOOD } });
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
    await upsert('ledger_link', 'only_one', { only_one: true, email, project: { key: apiKey, id: projectId }, token, rev: 0, looked_at: null, tried_at: new Date().toISOString(), problem: 'not_verified', allowed: [], created_at: new Date().toISOString() });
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
  // Nobody can send these any more, or read what becomes of them.
  await update('ledger_requests?over=is.false&status=in.(new,sent)', { over: true });
}
