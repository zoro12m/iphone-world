import { ApiError, endpoint } from '~/lib/api';
import { ROOMY } from '~/lib/enlarge';
import { photoIn } from '~/lib/photo-file';
import { pictured } from '~/lib/pictures';
import { requireStaff } from '~/lib/staff';

/**
 * The same photo larger and sharper, drawn by the network Cloudflare has for it. The desk holds the answer against the photo it sent (`trueTo` in
 * src/lib/enlarge.ts) before anybody sees it, and makes the photo larger by itself when none comes.
 */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const [width, height] = ['w', 'h'].map((k) => Number(ctx.url.searchParams.get(k)));
  if (![width, height].every((n) => Number.isInteger(n) && n > 0 && n <= ROOMY)) throw new ApiError(422, 'larger_size', 'That size does not work.');
  const { bytes } = await photoIn(ctx.request), no = 'This photo could not be made sharper just now.';
  return pictured(bytes, { width, height, fit: 'contain', upscale: 'generate' }, 95, { event: 'larger', off: no, usedUp: no, failed: no });
});
