import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { copies, makeCopy, openCopy } from '~/lib/backup';
import { note, requireOwner, requireStaff } from '~/lib/staff';

/** The copies there are, or one of them as a file. It holds customers and what goods cost, so it is for the owner only. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  requireOwner(staff);
  const at = ctx.url.searchParams.get('copy');
  if (at === null) return { copies: await copies() };
  const file = await openCopy(at);
  note(ctx, staff, 'Downloaded a copy of the shop', at.slice(0, 10));
  return new Response(file, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="iphone-world-${at.slice(0, 10)}.json"` },
  });
});

/** Makes a copy now. The next one follows a day later. */
export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  requireOwner(await requireStaff(ctx));
  await body(ctx.request, z.object({}));
  return makeCopy();
});
