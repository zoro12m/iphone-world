import { env } from 'cloudflare:workers';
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
  const secret = env.STAFF_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new ApiError(503, 'staff_not_set_up', 'Staff sign-in is not set up yet. Add STAFF_SESSION_SECRET.');
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function startSession(ctx: APIContext, staff: Staff) {
  const payload = toBase64(encoder.encode(JSON.stringify({ id: staff.id, exp: Date.now() + HOURS * 3_600_000 })));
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
  let data: { id: number; exp: number };
  try {
    const genuine = await crypto.subtle.verify('HMAC', await signingKey(), fromBase64(signature), encoder.encode(payload));
    if (!genuine) throw refuse();
    data = JSON.parse(new TextDecoder().decode(fromBase64(payload)));
  } catch (error) {
    throw error instanceof ApiError ? error : refuse();
  }
  if (data.exp < Date.now()) throw refuse();
  const [staff] = await select<Staff>(`admins?select=id,name,role&active=is.true&id=eq.${Number(data.id)}`);
  if (!staff) throw refuse();
  return staff;
}
