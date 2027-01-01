import { env } from './env';
import type { APIContext } from 'astro';
import { ApiError } from './api';
import { fromBase64, toBase64 } from './base64';
import { deviceOf } from './device';
import { insert, select, update } from './supabase';

/** Staff sign-in: a signed, http-only cookie that lasts one working day. */
const COOKIE = 'iw_staff';
const HOURS = 12;
/** A computer that several people use signs out by itself after this long without anybody. The page does it after 20 minutes, this is for one that was closed. */
const SHARED_MINUTES = 30;

export interface Staff {
  id: number;
  name: string;
  role: string;
}

const encoder = new TextEncoder();

/** Only the Worker has it. The old shop called it AUTH_SECRET. If this site takes over that Worker, the secret is already there. */
export function staffSecret(): string {
  const secret = env.STAFF_SESSION_SECRET ?? env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new ApiError(503, 'staff_not_set_up', 'Staff sign-in is not set up yet. Add STAFF_SESSION_SECRET.');
  return secret;
}

function signingKey() {
  return crypto.subtle.importKey('raw', encoder.encode(staffSecret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** Work that may go on after the answer is sent. */
const later = (ctx: APIContext, work: Promise<unknown>) => {
  const safe = work.catch((error) => console.error(JSON.stringify({ event: 'staff_note_failed', error: String(error) })));
  (ctx.locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext?.waitUntil(safe);
};

/**
 * `session` is the number the database raises with every new password, so an old sign-in stops working then. Each sign-in is a line in `staff_sessions`,
 * so it can be seen and ended from another device.
 */
export async function startSession(ctx: APIContext, staff: { id: number; session: number }, shared = false) {
  const s = crypto.randomUUID();
  await insert('staff_sessions', { id: s, admin_id: staff.id, session: staff.session, device: deviceOf(ctx.request.headers.get('User-Agent') ?? ''), shared });
  const payload = toBase64(encoder.encode(JSON.stringify({ id: staff.id, v: staff.session, s, exp: Date.now() + HOURS * 3_600_000 })));
  const signature = toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', await signingKey(), encoder.encode(payload))));
  ctx.cookies.set(COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    secure: ctx.url.protocol === 'https:',
    sameSite: 'strict',
    path: '/',
    maxAge: HOURS * 3600,
  });
}

/** What a browser keeps for a year after somebody signed in with it, so the next time is nothing new. It says nothing and opens nothing. */
const KNOWN = 'iw_desk_known';
const mark = async (id: number) => toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', await signingKey(), encoder.encode(`known:${id}`)))).slice(0, 24);

/** Whether this person signed in with this browser before. From now on they did. Several people may share one computer. */
export async function isNewDevice(ctx: APIContext, id: number): Promise<boolean> {
  const mine = await mark(id), known = (ctx.cookies.get(KNOWN)?.value ?? '').split('.').filter((x) => /^[\w+/=-]{24}$/.test(x)).slice(-7);
  const there = known.includes(mine);
  ctx.cookies.set(KNOWN, [...known.filter((x) => x !== mine), mine].join('.'), { httpOnly: true, secure: ctx.url.protocol === 'https:', sameSite: 'strict', path: '/api/staff', maxAge: 365 * 86_400 });
  return !there;
}

export async function endSession(ctx: APIContext) {
  const mine = await readSession(ctx).catch(() => null);
  ctx.cookies.delete(COOKIE, { path: '/' });
  if (mine?.s) await update(`staff_sessions?id=eq.${mine.s}&ended_at=is.null`, { ended_at: new Date().toISOString() });
}
/** The sign-ins that still open the desk. */
export const liveSince = () => new Date(Date.now() - HOURS * 3_600_000).toISOString();

const refuse = () => new ApiError(401, 'sign_in', 'Sign in to continue.');

/** Throws unless the cookie is one of ours and still valid. The database is not asked yet: see `requireStaff`. */
export async function readSession(ctx: APIContext): Promise<{ id: number; v: number; s?: string }> {
  const [payload, signature] = (ctx.cookies.get(COOKIE)?.value ?? '').split('.');
  if (!payload || !signature) throw refuse();
  let data: { id: number; v: number; s?: string; exp: number };
  try {
    const genuine = await crypto.subtle.verify('HMAC', await signingKey(), fromBase64(signature), encoder.encode(payload));
    if (!genuine) throw refuse();
    data = JSON.parse(new TextDecoder().decode(fromBase64(payload)));
  } catch (error) {
    throw error instanceof ApiError ? error : refuse();
  }
  if (data.exp < Date.now()) throw refuse();
  return data;
}

/** Throws unless the cookie is genuine, still valid, and the person is still active in `admins`. */
export async function requireStaff(ctx: APIContext): Promise<Staff> {
  const data = await readSession(ctx);
  // One that was opened before there was a list of them has no number, and runs out within a day.
  const s = typeof data.s === 'string' && /^[\da-f-]{36}$/.test(data.s) ? data.s : null;
  const [found] = await select<Staff & { here?: { ended_at: string | null; seen_at: string; shared: boolean }[] }>(
    `admins?select=id,name,role${s ? ',here:staff_sessions(ended_at,seen_at,shared)' : ''}&active=is.true&id=eq.${Number(data.id)}&session_version=eq.${Number(data.v)}${s ? `&here.id=eq.${s}` : ''}`);
  if (!found) throw refuse();
  const { here, ...staff } = found;
  if (s) {
    const [now] = here ?? [], quiet = now ? (Date.now() - Date.parse(now.seen_at)) / 60_000 : 0;
    if (!now || now.ended_at || (now.shared && quiet > SHARED_MINUTES)) throw refuse();
    if (quiet > 5) later(ctx, update(`staff_sessions?id=eq.${s}`, { seen_at: new Date().toISOString() }));
  }
  return staff;
}

/** Writes down who changed what, for the owner. It never stands in the way of the change itself. */
export const note = (ctx: APIContext, staff: Staff, what: string, about = '', was = '') =>
  later(ctx, insert('staff_log', { by_name: staff.name || `staff ${staff.id}`, what, about: about.slice(0, 200), was: was.slice(0, 1000) }));

export function requireOwner(staff: Staff) {
  if (staff.role !== 'owner') throw new ApiError(403, 'owner_only', 'Only the owner can do that.');
}
