import { ApiError, endpoint } from '~/lib/api';
import { photoIn, photoTypes } from '~/lib/photo-file';
import { requireStaff } from '~/lib/staff';
import { uploadPhoto } from '~/lib/supabase';

/** The two sizes of a photo arrive one after the other under one name: see src/lib/photo-size.ts. */
const named = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}-\d{3,4}w$/;

/** The browser shrinks the photo first, which protects the free plan's 1 GB of storage. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const { type, bytes } = await photoIn(ctx.request);
  const name = ctx.url.searchParams.get('name');
  if (name && !named.test(name)) throw new ApiError(422, 'photo_name', 'The photo did not upload. Try again.');
  return { url: await uploadPhoto(`products/${name ?? crypto.randomUUID()}.${photoTypes[type]}`, type, bytes) };
});
