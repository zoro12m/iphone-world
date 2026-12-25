import { fromBase64, toBase64 } from './base64';

const bytes = (text: string) => new TextEncoder().encode(text);

/** A key of its own for this one use, made from the secret that signs the staff in. */
async function keyFrom(secret: string, use: string) {
  const root = await crypto.subtle.importKey('raw', bytes(secret), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: bytes(`iphone-world ${use}`) }, root, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Locks a text that has to lie in the database. Without the secret, which only the Worker has, nobody can read or change it. */
export async function lockText(text: string, secret: string, use: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const locked = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(secret, use), bytes(text)));
  return `${toBase64(iv)}.${toBase64(locked)}`;
}

/** The text again, or null when somebody changed it or the secret is another one now. */
export async function unlockText(locked: string, secret: string, use: string): Promise<string | null> {
  const [iv, text] = locked.split('.');
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(iv) }, await keyFrom(secret, use), fromBase64(text)));
  } catch {
    return null;
  }
}
