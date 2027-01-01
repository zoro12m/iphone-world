import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

const price = z.number().min(0).max(1_000_000), sizes = z.record(z.string().max(40), price);
const schema = z.object({
  prices: z.array(z.object({ id: field.id, was: price, was_sizes: sizes, price, sizes })).max(500).default([]),
  /** What somebody counted on the shelf. Each product has a key of its own, so a second try after a lost connection writes nothing twice. */
  counts: z.array(z.object({
    key: field.key, product_id: field.id,
    pieces: z.array(z.object({ storage: z.string().max(40).default(''), color: z.string().max(60).default(''), quantity: z.number('Enter how many.').int('Enter a whole number.').min(0, 'Enter how many.').max(10_000, 'That is too many.') })).min(1).max(200),
  })).max(500).default([]),
  note: field.text(300),
}).refine((l) => l.prices.length + l.counts.length > 0, 'Nothing was changed.');

/** Prices and counts typed in one list, all or none. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const list = await body(ctx.request, schema, 600_000);
  const saved = await rpc<{ prices: number; counts: number }>('staff_save_list', { p: { ...list, by: staff.name || `staff ${staff.id}` } });
  await clearPages(ctx);
  return saved;
});
