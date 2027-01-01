import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { editOrder } from '~/lib/ledger';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

const price = z.number().min(0, 'Prices cannot be negative.').max(100_000, 'That is too much.');
const schema = z.object({
  number: z.string().max(20),
  /** An item that is in it already comes with its id, a new one with the address of its product. */
  items: z.array(z.object({
    id: field.id.optional(), slug: z.string().max(120).optional(), storage: z.string().max(40).nullable().default(null), color: z.string().max(60).nullable().default(null),
    qty: z.number().int().min(1).max(10), price: price.nullable().default(null), gift: z.boolean().default(false),
  })).min(1, 'An order needs at least one thing. Cancel it if they want nothing any more.').max(30),
  payment_method: z.enum(['cod', 'pickup']),
  zone_id: field.id.nullable(),
  /** Only when it is saved: when the desk saw the order change last, and the total staff agreed to. Without them it is only worked out. */
  seen: z.string().max(40).optional(), expected_total: z.number().min(0).max(10_000_000).optional(),
  city: field.text(80), address: field.text(300),
});

/** Changes what is in an order, how it gets there and what it costs. First the desk asks what comes out, then it saves exactly that. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const { seen, expected_total, items, ...rest } = await body(ctx.request, schema, 40_000);
  const p = { ...rest, items: items.map((i) => Object.fromEntries(Object.entries(i).filter(([, v]) => v !== null && v !== undefined))) };
  if (!seen || expected_total === undefined) return rpc('order_after', { p });
  const receipt = await editOrder({ ...p, seen, expected_total, by: staff.name || `staff ${staff.id}` });
  await clearPages(ctx);
  return receipt;
});
