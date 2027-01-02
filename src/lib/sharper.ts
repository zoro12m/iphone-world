import { env } from './env';
import { pictured } from './pictures';

/** What happened when the shop last tried it by itself. */
export interface Tried { at: string; ok: boolean; said?: string }

const HOUR = 3_600_000, FROM = '/photos/iphone-16-pro-natural-2-500.webp';

/**
 * Once a day the shop has one small photo of its own made larger and sharper at Cloudflare, so the desk knows that it works before somebody needs it, and not
 * after a product went up soft. It is one of the 5,000 free pictures of a month. After a no it asks again sooner. What came back is kept until the next time,
 * so it can be looked at. It lies with the copies of the shop, which nobody can open from outside.
 */
export async function trySharper(now = Date.now()): Promise<Tried | null> {
  const { BACKUPS: kv, IMAGES, ASSETS } = env;
  if (!kv || !IMAGES || !ASSETS) return null;
  const last = await lastTried();
  if (last && now - Date.parse(last.at) < (last.ok ? 24 * HOUR - 20 * 60_000 : 6 * HOUR)) return null;
  const at = new Date(now).toISOString();
  let tried: Tried;
  try {
    const small = await ASSETS.fetch(new Request(`https://shop${FROM}`));
    if (!small.ok) throw new Error(`The photo is not there: ${small.status}`);
    const made = await pictured(await small.arrayBuffer(), { width: 1000, height: 1000, fit: 'contain', upscale: 'generate' }, 90, { event: 'larger', off: '', usedUp: 'The free pictures of this month are used up.', failed: 'Cloudflare said no.' });
    await kv.put('check/larger.webp', new Uint8Array(await made.arrayBuffer()));
    tried = { at, ok: true };
  } catch (error) {
    tried = { at, ok: false, said: String((error as { detail?: string }).detail ?? (error as Error).message ?? error).slice(0, 300) };
  }
  await kv.put('check/larger', JSON.stringify(tried));
  return tried;
}
export const lastTried = async () => (await env.BACKUPS?.get<Tried>('check/larger', 'json')) ?? null;
