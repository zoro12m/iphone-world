import { env } from './env';
import type { APIContext } from 'astro';
import { ApiError } from './api';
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
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function signingKey() {
  // The old shop at this address signed its staff in with AUTH_SECRET. It is still there, so it is used until a new one is set.
  const secret = env.STAFF_SESSION_SECRET ?? env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new ApiError(503, 'staff_not_set_up', 'Staff sign-in is not set up yet. Add STAFF_SESSION_SECRET.');
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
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

export const endSession = (ctx: APIContext) => ctx.cookies.delete(COOKIE, { path: '/' });

/** Throws unless the cookie is genuine, still valid, and the person is still active in `admins`. */
export async function requireStaff(ctx: APIContext): Promise<Staff> {
  const refuse = () => new ApiError(401, 'sign_in', 'Sign in to continue.');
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
  const [staff] = await select<Staff>(`admins?select=id,name,role&active=is.true&id=eq.${Number(data.id)}&session_version=eq.${Number(data.v)}`);
  if (!staff) throw refuse();
  return staff;
}

export function requireOwner(staff: Staff) {
  if (staff.role !== 'owner') throw new ApiError(403, 'owner_only', 'Only the owner can do that.');
}
