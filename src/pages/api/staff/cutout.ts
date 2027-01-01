import { endpoint } from '~/lib/api';
import { photoIn } from '~/lib/photo-file';
import { pictured } from '~/lib/pictures';
import { requireStaff } from '~/lib/staff';

/** The same photo without its background, which is see-through instead. The desk puts the product in the middle of a new one. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const { bytes } = await photoIn(ctx.request);
  return pictured(bytes, { segment: 'foreground' }, 92, {
    event: 'cutout',
    off: 'Backgrounds cannot be taken away here, so this photo stays as it is.',
    usedUp: 'The 5,000 free backgrounds of this month are used up. It works again next month, and until then photos stay as they are.',
    failed: 'The background could not be taken away just now. Tap Clear background to try again.',
  });
});
