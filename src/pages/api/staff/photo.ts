import { ApiError, endpoint } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { uploadPhoto } from '~/lib/supabase';

const types: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/avif': 'avif' };
/** The two sizes of a photo arrive one after the other under one name: see src/lib/photo-size.ts. */
const named = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}-\d{3,4}w$/;

/** How each kind of file starts. What a browser calls a file can be wrong, so the shop looks for itself. */
const starts: Record<string, RegExp> = { webp: /^RIFF.{4}WEBP/s, jpg: /^\xff\xd8\xff/, png: /^\x89PNG/, avif: /^.{4}ftyp(avif|avis|mif1)/s };

/** The browser shrinks the photo first, which protects the free plan's 1 GB of storage. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const type = ctx.request.headers.get('Content-Type') ?? '';
  if (!types[type]) throw new ApiError(415, 'photo_type', 'Use a JPG, PNG, WebP or AVIF photo.');
  const bytes = await ctx.request.arrayBuffer();
  if (bytes.byteLength > 4_000_000) throw new ApiError(413, 'photo_size', 'That photo is over 4 MB. Choose a smaller one.');
  if (!starts[types[type]].test(String.fromCharCode(...new Uint8Array(bytes, 0, Math.min(16, bytes.byteLength))))) throw new ApiError(415, 'photo_type', 'That file is not a photo we can show. Use a JPG, PNG, WebP or AVIF photo.');
  const name = ctx.url.searchParams.get('name');
  if (name && !named.test(name)) throw new ApiError(422, 'photo_name', 'The photo did not upload. Try again.');
  return { url: await uploadPhoto(`products/${name ?? crypto.randomUUID()}.${types[type]}`, type, bytes) };
});
