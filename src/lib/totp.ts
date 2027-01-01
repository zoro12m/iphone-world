import { fromBase64, toBase64 } from './base64';

/**
 * The codes an app like Google Authenticator or the passwords of an iPhone shows: six digits, a new one every 30 seconds (RFC 6238).
 * The key is kept locked, so nobody who reads the database can make codes with it.
 */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', STEP = 30_000;
const encoder = new TextEncoder();

export function toBase32(bytes: Uint8Array): string {
  let bits = '';
  for (const b of bytes) bits += b.toString(2).padStart(8, '0');
  return (bits.match(/.{1,5}/g) ?? []).map((five) => LETTERS[parseInt(five.padEnd(5, '0'), 2)]).join('');
}
export function fromBase32(text: string): Uint8Array<ArrayBuffer> {
  let bits = '';
  for (const c of text.toUpperCase().replace(/[^A-Z2-7]/g, '')) bits += LETTERS.indexOf(c).toString(2).padStart(5, '0');
  return Uint8Array.from((bits.match(/.{8}/g) ?? []).map((eight) => parseInt(eight, 2)));
}

/** A key of its own for somebody who turns the second step on. */
export const newKey = () => toBase32(crypto.getRandomValues(new Uint8Array(20)));
export const stepOf = (at = Date.now()) => Math.floor(at / STEP);

export async function codeAt(key: string, step: number): Promise<string> {
  const counter = new DataView(new ArrayBuffer(8));
  counter.setBigUint64(0, BigInt(step));
  const signed = new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', fromBase32(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']), counter.buffer));
  const at = signed[19] & 15;
  return String((((signed[at] & 127) << 24) | (signed[at + 1] << 16) | (signed[at + 2] << 8) | signed[at + 3]) % 1_000_000).padStart(6, '0');
}

/** Which step of the clock a code belongs to, or null. The one before and the one after count too: clocks differ, and people type slowly. */
export async function stepFor(key: string, code: string, now = Date.now()): Promise<number | null> {
  const typed = code.replace(/\D/g, '');
  if (typed.length !== 6) return null;
  for (const step of [stepOf(now), stepOf(now) - 1, stepOf(now) + 1]) if (await codeAt(key, step) === typed) return step;
  return null;
}

/** What an app reads from the QR code. */
export const addressOf = (key: string, who: string) => `otpauth://totp/${encodeURIComponent(`iPhone World desk:${who}`)}?secret=${key}&issuer=${encodeURIComponent('iPhone World desk')}`;

const box = async (secret: string) => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', encoder.encode(`second step:${secret}`)), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function lock(key: string, secret: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return `${toBase64(iv)}.${toBase64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await box(secret), encoder.encode(key))))}`;
}
/** Null when it was locked with another secret: then only a code from paper, or another owner, opens the desk. */
export async function unlock(locked: string, secret: string): Promise<string | null> {
  const [iv, text] = locked.split('.');
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(iv) }, await box(secret), fromBase64(text)));
  } catch {
    return null;
  }
}

/** Codes for a piece of paper, without letters and numbers that look the same. */
const CLEAR = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const paperCodes = () => Array.from({ length: 8 }, () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => CLEAR[b % 32]).join('').replace(/^.{5}/, '$&-'));
export const isPaper = (code: string) => code.replace(/[^a-z\d]/gi, '').length === 10;
/** Only the print of a paper code is kept. */
export async function printOf(code: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(`paper code:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(code.toUpperCase().replace(/[^A-Z\d]/g, '')))));
}
