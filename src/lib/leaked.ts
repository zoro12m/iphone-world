import { env } from './env';

const hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();

/**
 * Whether a password stands on a list of stolen ones. Have I Been Pwned gets the first five of the forty letters of its print, which hundreds of
 * passwords share, and never the password or who it is for. When it does not answer, the password counts as good.
 */
export async function isLeaked(password: string): Promise<boolean> {
  const print = hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password)));
  const home = env.SUPABASE_URL?.startsWith('http://127.0.0.1') ? `${env.SUPABASE_URL}/range` : 'https://api.pwnedpasswords.com/range';
  try {
    const res = await fetch(`${home}/${print.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' }, signal: AbortSignal.timeout(2000) });
    return res.ok && (await res.text()).split('\n').some((line) => { const [rest, times] = line.trim().split(':'); return rest === print.slice(5) && Number(times) > 0; });
  } catch {
    return false;
  }
}
export const LEAKED = 'This password is on a list of stolen ones, so others try it first. Choose another one.';
