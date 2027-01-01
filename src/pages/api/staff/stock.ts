import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { like, searchWords } from '~/lib/desk-rows';
import { payNames } from '~/lib/pay';
import { requireStaff } from '~/lib/staff';
import { rpc, select } from '~/lib/supabase';

/** The stock book, newest first: all of it, one product, or lines that mention some words (a supplier, an IMEI, an order). */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const product = Number(ctx.url.searchParams.get('product'));
  const words = searchWords(ctx.url.searchParams.get('q') ?? '');
  const only = field.id.safeParse(product).success && product > 0 ? `&product_id=eq.${product}` : '';
  const about = words ? `&or=(product_name.ilike.${like(words)},storage.ilike.${like(words)},color.ilike.${like(words)},note.ilike.${like(words)},ref.ilike.${like(words)},by_name.ilike.${like(words)})` : '';
  return select(`stock_movements?select=id,product_id,product_name,storage,color,change,stock_after,reason,unit_price,pay_how,note,ref,by_name,created_at${only}${about}&order=created_at.desc,id.desc&limit=${only ? 40 : 100}`);
});

const price = z.number().min(0, 'Prices cannot be negative.').max(100_000, 'That is too much.').nullable().default(null);
const move = z.object({
  key: field.key,
  product_id: field.id,
  reason: z.enum(['received', 'sold', 'returned', 'damaged', 'counted']),
  /** Which ones, and how many of each. A product without sizes and colours has one, without a name. */
  pieces: z.array(z.object({
    storage: z.string().max(40).default(''), color: z.string().max(60).default(''),
    quantity: z.number('Enter how many.').int('Enter a whole number.').min(0, 'Enter how many.').max(10_000, 'That is too many.'),
  })).min(1, 'Enter how many.').max(200),
  unit_price: price,
  unit_cost: price,
  note: field.text(300),
  /** How they paid at the counter, or how they got their money back. */
  pay_how: z.enum(payNames).nullable().default(null),
  /** Whether the owner's money ledger is asked to write this sale down too. */
  ledger: z.boolean().default(false),
}).refine((m) => m.reason === 'counted' || m.pieces.every((x) => x.quantity > 0), { path: ['pieces'], message: 'Enter how many.' });

/** Pieces in or out. The database works out the new stock and writes the line in the book, both or neither. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const m = await body(ctx.request, move, 60_000);
  // Only the owner sees what goods cost, so only the owner can change it here.
  const unit_cost = staff.role === 'owner' ? m.unit_cost : null;
  const result = await rpc<{ stock: number }>('staff_move_and_tell', { p: { ...m, unit_cost, by: staff.name || `staff ${staff.id}` } });
  await clearPages(ctx);
  return result;
});
