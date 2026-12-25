import { createDecipheriv, createECDH, generateKeyPairSync, hkdfSync, randomBytes } from 'node:crypto';

/** A phone of the tests: it has the keys a browser would make, and reads what was sent to it with other code than the site's own. */
export interface TestDevice { endpoint: string; p256dh: string; auth: string; private: Buffer }

export function newDevice(name: string): TestDevice {
  const pair = createECDH('prime256v1');
  const shown = pair.generateKeys();
  return { endpoint: `http://127.0.0.1:54420/push/${name}`, p256dh: shown.toString('base64url'), auth: randomBytes(16).toString('base64url'), private: pair.getPrivateKey() };
}

/** The same as `openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -outform DER | base64 -w0`. */
export const newKey = () => generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64');

/** Reads a locked text (RFC 8188 and 8291), or throws when it is not for this device. */
export function unlock(locked: Uint8Array, device: TestDevice): string {
  const all = Buffer.from(locked);
  const salt = all.subarray(0, 16), length = all[20], theirs = all.subarray(21, 21 + length), text = all.subarray(21 + length);
  const pair = createECDH('prime256v1');
  pair.setPrivateKey(device.private);
  const derive = (salted: Uint8Array, secret: Uint8Array, info: Uint8Array, size: number) => Buffer.from(hkdfSync('sha256', secret, salted, info, size));
  const secret = derive(Buffer.from(device.auth, 'base64url'), pair.computeSecret(theirs), Buffer.concat([Buffer.from('WebPush: info\0'), Buffer.from(device.p256dh, 'base64url'), theirs]), 32);
  const aes = createDecipheriv('aes-128-gcm', derive(salt, secret, Buffer.from('Content-Encoding: aes128gcm\0'), 16), derive(salt, secret, Buffer.from('Content-Encoding: nonce\0'), 12));
  aes.setAuthTag(text.subarray(-16));
  const open = Buffer.concat([aes.update(text.subarray(0, -16)), aes.final()]);
  return open.subarray(0, open.lastIndexOf(2)).toString('utf8');
}
