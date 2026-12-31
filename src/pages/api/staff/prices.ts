import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

const price = z.number().min(0).max(1_000_000), sizes = z.record(z.string().max(40), price);
const schema = z.object({ changes: z.array(z.object({ id: field.id, was: price, was_sizes: sizes, price: price.min(0.01), sizes })).min(1, 'Choose a product first.').max(2000) });

/** New prices for many products at once, all or none. What the desk showed goes along, so a price somebody else just changed is never written over. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const { changes } = await body(ctx.request, schema);
  const changed = await rpc<number>('staff_set_prices', { p_changes: changes });
  await clearPages(ctx);
  return { changed };
});
