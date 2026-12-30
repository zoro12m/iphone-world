import { endpoint, json } from '~/lib/api';
import { keepFilm } from '~/lib/films';
import { requireStaff } from '~/lib/staff';

/** The browser makes the film small first, and sends its still picture before it: see src/client/film.ts. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  return json({ url: await keepFilm(ctx.url.searchParams.get('name') ?? '', await ctx.request.arrayBuffer()) });
});
