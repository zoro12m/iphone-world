import { fromBase64, toBase64 } from './base64';

/**
 * Writes to a phone or computer through the push service of its browser: Google, Apple, Mozilla or Microsoft.
 *
 * The text is locked for that one device (RFC 8291), so the service in between cannot read it, and every request is signed with the
 * shop's own key (RFC 8292), so nobody else can write there. Both are part of the Web Crypto API, so this needs no library.
 */
export interface Device { endpoint: string; p256dh: string; auth: string }
export interface Alert { title: string; body: string; tag: string; url: string }
/** `gone` means that this browser took its address back, for example because the app was deleted. It never comes back. */
export interface Answer { error: string | null; gone: boolean }

/** Who a push service can turn to. It has to be an address of the shop, and this one stays the shop's. */
const contact = 'https://shop.iphoneworld.workers.dev';
const curve = { name: 'ECDH', namedCurve: 'P-256' };
const signature = { name: 'ECDSA', namedCurve: 'P-256' };
const bytes = (text: string) => new TextEncoder().encode(text);

function join(...parts: Uint8Array[]) {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  return all;
}

async function derive(salt: BufferSource, secret: BufferSource, info: BufferSource, length: number) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

/** Locks a text for one device. `fixed` is only for the example of the standard, which names the key and the salt. */
export async function lock(text: string, device: Pick<Device, 'p256dh' | 'auth'>, fixed?: { pair: CryptoKeyPair; salt: Uint8Array<ArrayBuffer> }) {
  const pair = fixed?.pair ?? await crypto.subtle.generateKey(curve, true, ['deriveBits']) as CryptoKeyPair;
  const salt = fixed?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const theirs = fromBase64(device.p256dh);
  const ours = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey) as ArrayBuffer);
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, curve, false, []) }, pair.privateKey, 256);
  const secret = await derive(fromBase64(device.auth), shared, join(bytes('WebPush: info\0'), theirs, ours), 32);
  const [key, nonce] = await Promise.all([derive(salt, secret, bytes('Content-Encoding: aes128gcm\0'), 16), derive(salt, secret, bytes('Content-Encoding: nonce\0'), 12)]);
  const aes = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  // One record: the 2 at the end says that nothing follows.
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, join(bytes(text), new Uint8Array([2])));
  const head = new Uint8Array(21);
  head.set(salt);
  new DataView(head.buffer).setUint32(16, 4096);
  head[20] = ours.length;
  return join(head, ours, new Uint8Array(locked));
}

let opened: { secret: string; key: Promise<{ sign: CryptoKey; shown: string }> } | null = null;
/** The key of the shop, from the PUSH_KEY of .dev.vars.example. `shown` is the half that every browser gets to see. */
export function openKey(secret: string) {
  if (opened?.secret !== secret) {
    const read = async () => {
      const sign = await crypto.subtle.importKey('pkcs8', fromBase64(secret), signature, true, ['sign']);
      const { x, y } = await crypto.subtle.exportKey('jwk', sign) as JsonWebKey;
      return { sign, shown: toBase64(join(new Uint8Array([4]), fromBase64(x!), fromBase64(y!))) };
    };
    opened = { secret, key: read() };
  }
  return opened.key;
}

const passes = new Map<string, { pass: string; until: number }>();
/** The signed pass for one push service. It is good for 12 hours and used again until then: Apple does not want a new one each time. */
async function passFor(endpoint: string, secret: string) {
  const { sign, shown } = await openKey(secret);
  const { origin } = new URL(endpoint);
  const name = `${origin} ${shown}`;
  const now = Math.floor(Date.now() / 1000);
  let known = passes.get(name);
  if (!known || known.until < now + 3600) {
    const until = now + 12 * 3600;
    const claims = [{ typ: 'JWT', alg: 'ES256' }, { aud: origin, exp: until, sub: contact }].map((part) => toBase64(bytes(JSON.stringify(part)))).join('.');
    const signed = toBase64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, sign, bytes(claims))));
    known = { pass: `vapid t=${claims}.${signed}, k=${shown}`, until };
    passes.set(name, known);
  }
  return known.pass;
}

const services = [/^fcm\.googleapis\.com$/, /^[a-z0-9-]+\.push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^[a-z0-9-]+\.notify\.windows\.com$/];
/** The Worker writes to the address a browser names, so only the real push services are taken. `local` is the stand-in of the tests. */
export function isPushService(address: string, local = false) {
  if (!URL.canParse(address)) return false;
  const url = new URL(address);
  if (local && url.origin === 'http://127.0.0.1:54420') return true;
  return url.protocol === 'https:' && !url.port && !url.username && !url.password && services.some((s) => s.test(url.hostname));
}

/** Sends one alert to one device, and says how it went. It never throws. */
export async function push(device: Device, alert: Alert, secret: string): Promise<Answer> {
  try {
    const [Authorization, body] = await Promise.all([passFor(device.endpoint, secret), lock(JSON.stringify(alert), device)]);
    const res = await fetch(device.endpoint, {
      method: 'POST',
      // A phone that is switched off still hears about it for a day. `Topic` replaces the same alert when it is sent a second time.
      headers: { Authorization, 'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm', TTL: '86400', Urgency: 'high', Topic: alert.tag },
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    const reason = await res.text().catch(() => '');
    if (res.ok) return { error: null, gone: false };
    const gone = res.status === 404 || res.status === 410;
    // Never the address of the device: it belongs to one person.
    if (!gone) console.error(JSON.stringify({ event: 'push_refused', service: new URL(device.endpoint).hostname, status: res.status, reason: reason.slice(0, 200) }));
    return { error: `HTTP ${res.status}`, gone };
  } catch (error) {
    console.error(JSON.stringify({ event: 'push_failed', error: (error as Error).name }));
    return { error: (error as Error).name, gone: false };
  }
}

const areas: Record<string, string> = { order: 'Orders', repair: 'Repairs', trade_in: 'Trade-ins', message: 'Messages', sign_in: 'Settings', wish: 'Products', day: 'Dashboard' };
/** Cut between signs, so half an emoji never stays behind. */
const short = (text: string, most: number) => { const signs = [...text]; return signs.length > most ? `${signs.slice(0, most - 1).join('').trimEnd()}…` : text; };

/** What the phone shows for a line of `notifications`. A tap opens the order itself, so "Open the desk" is only said when nothing else is. */
export function alertOf({ kind, ref, body }: { kind: string; ref: string; body: string }): Alert {
  const [title, ...lines] = body.split('\n');
  const tellable = lines.length > 1 ? lines.filter((l) => !l.startsWith('Open the desk')) : lines;
  const area = areas[kind];
  return {
    title: short(title, 80),
    body: short(tellable.join('\n'), 240),
    tag: `${kind}-${ref}`.replace(/[^\w-]/g, '').slice(0, 32),
    url: `/admin${area ? `#${area}${kind === 'message' || kind === 'sign_in' || kind === 'day' ? '' : `/${encodeURIComponent(ref)}`}` : ''}`,
  };
}
