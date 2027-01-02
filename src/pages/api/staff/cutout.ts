import { ApiError, endpoint } from '~/lib/api';
import { env } from '~/lib/env';
import { photoIn } from '~/lib/photo-file';
import { requireStaff } from '~/lib/staff';

/** What Cloudflare answers when the 5,000 pictures a month of the free plan are used up. It never costs anything: it stops. */
const USED_UP = 9422;

/**
 * The same photo without its background, which is see-through instead. Cloudflare Images does it. Nothing is kept: the desk puts the product in the middle of a
 * new photo and uploads it like any other. When this does not work, the desk goes on with the photo as it is.
 */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const { bytes } = await photoIn(ctx.request);
  if (!env.IMAGES) throw new ApiError(503, 'cutout_off', 'Backgrounds cannot be taken away here, so this photo stays as it is.');
  try {
    const made = await env.IMAGES.input(new Blob([bytes]).stream()).transform({ segment: 'foreground' }).output({ format: 'image/webp', quality: 92 });
    return new Response(made.image(), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store' } });
  } catch (error) {
    const code = (error as { code?: number }).code;
    console.error(JSON.stringify({ event: 'cutout_failed', code, error: String(error) }));
    throw code === USED_UP ? new ApiError(503, 'cutout_used_up', 'The 5,000 free backgrounds of this month are used up. It works again next month, and until then photos stay as they are.')
      : new ApiError(502, 'cutout_failed', 'The background could not be taken away just now. Tap Clear background to try again.');
  }
});
