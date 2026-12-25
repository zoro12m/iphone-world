import { createPublicKey, verify } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fromBase64, toBase64 } from '../../src/lib/base64';
import { alertOf, isPushService, lock, openKey, push } from '../../src/lib/push';
import { newDevice, newKey, unlock } from '../support/device';

/** The example of RFC 8291, appendix A. */
const example = {
  text: 'When I grow up, I want to be a watermelon',
  ours: { private: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw', public: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8' },
  theirs: { private: 'q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94', public: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4' },
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  salt: 'DGv6ra1nlYgDCS1FRnbzlw',
  locked: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
};

async function pairOf({ private: d, public: shown }: { private: string; public: string }) {
  const point = fromBase64(shown);
  const jwk = { kty: 'EC', crv: 'P-256', d, x: toBase64(point.slice(1, 33)), y: toBase64(point.slice(33)) };
  const { d: _d, ...open } = jwk;
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  return {
    privateKey: await crypto.subtle.importKey('jwk', jwk, curve, true, ['deriveBits']),
    publicKey: await crypto.subtle.importKey('jwk', open, curve, true, []),
  } as CryptoKeyPair;
}

afterEach(() => vi.unstubAllGlobals());

describe('alerts on a phone', () => {
  it('locks a text exactly like the example of the standard', async () => {
    const locked = await lock(example.text, { p256dh: example.theirs.public, auth: example.auth }, { pair: await pairOf(example.ours), salt: fromBase64(example.salt) });
    expect(toBase64(locked)).toBe(example.locked);
  });

  it('can be read by the device it is for, and by no other', async () => {
    const mine = newDevice('mine'), other = newDevice('other');
    const text = 'New order IW-ABC234\nالمجموع 😀';
    const first = await lock(text, mine), second = await lock(text, mine);
    expect(unlock(first, mine)).toBe(text);
    // A new key and salt each time, so the same alert never looks the same on its way.
    expect(toBase64(first)).not.toBe(toBase64(second));
    expect(() => unlock(first, other)).toThrow();
  });

  it('signs the request, so nobody else can write to the phone', async () => {
    const secret = newKey(), device = newDevice('signed');
    const sent: { address: string; init: RequestInit }[] = [];
    vi.stubGlobal('fetch', async (address: string, init: RequestInit) => { sent.push({ address, init }); return new Response(null, { status: 201 }); });
    const alert = { title: 'New order IW-ABC234', body: '1x iPhone 15', tag: 'order-IW-ABC234', url: '/admin#Orders/IW-ABC234' };
    expect(await push(device, alert, secret)).toEqual({ error: null, gone: false });
    expect(await push(device, alert, secret)).toEqual({ error: null, gone: false });
    const headers = sent[0].init.headers as Record<string, string>;
    expect(headers).toMatchObject({ TTL: '86400', Urgency: 'high', Topic: 'order-IW-ABC234', 'Content-Encoding': 'aes128gcm' });
    expect(JSON.parse(unlock(sent[0].init.body as Uint8Array, device))).toEqual(alert);

    const [, token, shown] = headers.Authorization.match(/^vapid t=([^,]+), k=(.+)$/)!;
    expect(shown).toBe((await openKey(secret)).shown);
    const [head, claims, signed] = token.split('.');
    expect(JSON.parse(Buffer.from(head, 'base64url').toString())).toEqual({ typ: 'JWT', alg: 'ES256' });
    const said = JSON.parse(Buffer.from(claims, 'base64url').toString());
    expect(said.aud).toBe(new URL(device.endpoint).origin);
    expect(said.sub).toMatch(/^https:\/\//);
    // Apple refuses a pass that is good for more than a day.
    expect(said.exp - Date.now() / 1000).toBeGreaterThan(3600);
    expect(said.exp - Date.now() / 1000).toBeLessThan(86_400);
    const point = Buffer.from(shown, 'base64url');
    const key = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') } });
    expect(verify('sha256', Buffer.from(`${head}.${claims}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(signed, 'base64url'))).toBe(true);
    // The same pass is used again, as Apple asks for.
    expect((sent[1].init.headers as Record<string, string>).Authorization).toBe(headers.Authorization);
  });

  it('knows when a phone is gone, and never throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const device = newDevice('gone'), alert = { title: 'a', body: 'b', tag: 'c', url: '/admin' };
    for (const [status, answer] of [[410, { error: 'HTTP 410', gone: true }], [404, { error: 'HTTP 404', gone: true }], [403, { error: 'HTTP 403', gone: false }], [500, { error: 'HTTP 500', gone: false }]] as const) {
      vi.stubGlobal('fetch', async () => new Response('{"reason":"x"}', { status }));
      expect(await push(device, alert, newKey())).toEqual(answer);
    }
    vi.stubGlobal('fetch', async () => { throw new TypeError('no network'); });
    expect(await push(device, alert, newKey())).toEqual({ error: 'TypeError', gone: false });
    expect((await push({ ...device, p256dh: 'A'.repeat(87) }, alert, newKey())).error).toBeTruthy();
    expect((await push(device, alert, 'not a key')).error).toBeTruthy();
    vi.restoreAllMocks();
  });

  it('writes only to the push services of the browsers', () => {
    for (const real of ['https://fcm.googleapis.com/fcm/send/abc:def', 'https://web.push.apple.com/QGx', 'https://updates.push.services.mozilla.com/wpush/v2/gAA', 'https://wns2-par02p.notify.windows.com/w/?token=x']) expect(isPushService(real), real).toBe(true);
    for (const wrong of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.example.com/x', 'https://example.com/fcm.googleapis.com', 'https://push.apple.com.evil.test/', 'https://user@fcm.googleapis.com/x', 'https://fcm.googleapis.com:8443/x', 'https://127.0.0.1/x', 'http://127.0.0.1:54420/push/1', 'ftp://web.push.apple.com/x', 'nothing', '']) expect(isPushService(wrong), wrong).toBe(false);
    expect(isPushService('http://127.0.0.1:54420/push/1', true)).toBe(true);
    expect(isPushService('http://127.0.0.1:5432/push/1', true)).toBe(false);
  });

  it('says what is new, and opens it', () => {
    expect(alertOf({ kind: 'order', ref: 'IW-ABC234', body: 'New order IW-ABC234\n1x iPhone 15 Pro, 256GB\nTotal $999.00, cash on delivery\nOpen the desk for the customer.' }))
      .toEqual({ title: 'New order IW-ABC234', body: '1x iPhone 15 Pro, 256GB\nTotal $999.00, cash on delivery', tag: 'order-IW-ABC234', url: '/admin#Orders/IW-ABC234' });
    expect(alertOf({ kind: 'trade_in', ref: 'TI-ABC234', body: 'New trade-in TI-ABC234\niPhone 13 128GB, good' }).url).toBe('/admin#Trade-ins/TI-ABC234');
    expect(alertOf({ kind: 'message', ref: '7', body: 'New question\nOpen the desk to read it.' })).toEqual({ title: 'New question', body: 'Open the desk to read it.', tag: 'message-7', url: '/admin#Messages' });
    // A bag with thirty things in it still fits: a push service takes 4 KB at most, and a phone shows a few lines.
    const long = alertOf({ kind: 'order', ref: 'IW-ABC234', body: `New order IW-ABC234\n${'1x Something with a very long name 😀\n'.repeat(60)}Total $1.00` });
    expect([...long.body].length).toBeLessThanOrEqual(240);
    expect(long.body.isWellFormed()).toBe(true);
    expect(long.body.endsWith('…')).toBe(true);
  });
});
