import { ApiError, endpoint } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { uploadPhoto } from '~/lib/supabase';

const types: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/avif': 'avif' };

/** The browser shrinks the photo first, which protects the free plan's 1 GB of storage. */
export const POST = endpoint('LIMIT_LOOKUPS', async (ctx) => {
  await requireStaff(ctx);
  const type = ctx.request.headers.get('Content-Type') ?? '';
  if (!types[type]) throw new ApiError(415, 'photo_type', 'Use a JPG, PNG, WebP or AVIF photo.');
  const bytes = await ctx.request.arrayBuffer();
  if (bytes.byteLength > 4_000_000) throw new ApiError(413, 'photo_size', 'That photo is over 4 MB. Choose a smaller one.');
  return { url: await uploadPhoto(`products/${crypto.randomUUID()}.${types[type]}`, type, bytes) };
});
