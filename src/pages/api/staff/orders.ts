import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { placeOrder } from '~/lib/ledger';
import { requireStaff } from '~/lib/staff';
import { notedItems } from '../quote';

const schema = z.object({
  key: field.key,
  name: z.string().trim().min(2, 'Enter their name.').max(80, 'That name is too long.'),
  phone: field.phone,
  payment_method: z.enum(['cod', 'pickup'], 'Choose how they get it.'),
  zone_id: field.id.nullable().default(null),
  city: field.text(80),
  address: field.text(300),
  admin_note: field.text(2000),
  expected_total: z.number().min(0).max(10_000_000),
  items: notedItems,
}).refine((o) => o.payment_method === 'pickup' || o.city.length > 1, { path: ['city'], message: 'Enter the town or city.' });

/**
 * An order somebody made by chat, by phone or at the counter. It goes through the same function as an order of the site, so it
 * has the same prices, takes the same stock and gets a reference the customer can follow.
 */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const order = await body(ctx.request, schema);
  const receipt = await placeOrder({ ...order, locale: 'en', staff: staff.name || `staff ${staff.id}` });
  await clearPages(ctx);
  return receipt;
});
