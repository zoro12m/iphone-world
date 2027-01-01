import { env } from './env';
import type { APIContext } from 'astro';
import { ApiError } from './api';
import { fromBase64, toBase64 } from './base64';
import { select } from './supabase';

/** Staff sign-in: a signed, http-only cookie that lasts one working day. */
const COOKIE = 'iw_staff';
const HOURS = 12;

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

/** `session` is the number the database raises with every new password, so an old sign-in stops working then. */
export async function startSession(ctx: APIContext, staff: { id: number; session: number }) {
  const payload = toBase64(encoder.encode(JSON.stringify({ id: staff.id, v: staff.session, exp: Date.now() + HOURS * 3_600_000 })));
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

export const endSession = (ctx: APIContext) => ctx.cookies.delete(COOKIE, { path: '/' });

const refuse = () => new ApiError(401, 'sign_in', 'Sign in to continue.');

/** Throws unless the cookie is one of ours and still valid. The database is not asked yet: see `requireStaff`. */
export async function readSession(ctx: APIContext): Promise<{ id: number; v: number }> {
  const [payload, signature] = (ctx.cookies.get(COOKIE)?.value ?? '').split('.');
  if (!payload || !signature) throw refuse();
  let data: { id: number; v: number; exp: number };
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
  const [staff] = await select<Staff>(`admins?select=id,name,role&active=is.true&id=eq.${Number(data.id)}&session_version=eq.${Number(data.v)}`);
  if (!staff) throw refuse();
  return staff;
}

export function requireOwner(staff: Staff) {
  if (staff.role !== 'owner') throw new ApiError(403, 'owner_only', 'Only the owner can do that.');
}
