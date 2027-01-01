import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { requireStaff } from '~/lib/staff';
import { rpc, select } from '~/lib/supabase';

/** What one product cost before, the last change first. The price for customers only: what it cost the shop stands nowhere here. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const id = field.id.safeParse(Number(ctx.url.searchParams.get('product')));
  if (!id.success) throw new ApiError(404, 'not_found', 'That product is not here any more.');
  return select(`price_book?select=id,at,by_name,why,before,after&product_id=eq.${id.data}&order=id.desc&limit=40`);
});

const price = z.number().min(0).max(1_000_000), sizes = z.record(z.string().max(40), price);
const schema = z.object({
  changes: z.array(z.object({ id: field.id, was: price, was_sizes: sizes, price, sizes })).min(1, 'Choose a product first.').max(2000),
  /** An offer that really ends: the old prices come back by themselves after its last day. */
  offer: z.object({ title: field.text(60), until: z.iso.date('Choose the last day.') }).optional(),
});

/** New prices for many products at once, all or none. What the desk showed goes along, so a price somebody else just changed is never written over. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), by = staff.name || `staff ${staff.id}`;
  const { changes, offer } = await body(ctx.request, schema, 600_000);
  const changed = offer ? await rpc<number>('staff_set_offer', { p: { changes, ...offer, by } }) : await rpc<number>('staff_set_prices', { p_changes: changes, p_by: by });
  await clearPages(ctx);
  return { changed };
});
