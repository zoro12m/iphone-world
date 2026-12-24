import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { forgetCatalog, getCatalog } from '~/lib/catalog';
import { notifySoon } from '~/lib/notify';
import { customerId, rpc } from '~/lib/supabase';
import type { Receipt } from '~/lib/types';
import { items } from './quote';

const schema = z.object({
  key: field.key,
  name: field.name,
  phone: field.phone,
  email: field.email,
  payment_method: z.enum(['cod', 'pickup'], 'Choose how you want to get your order.'),
  zone_id: z.number().int().nullable().default(null),
  city: field.text(80),
  address: field.text(300),
  notes: field.text(500),
  promo_code: field.text(40),
  /** What the customer saw when they placed the order. When it is no longer that, they are asked again. */
  expected_total: z.number().min(0).max(10_000_000),
  items,
});

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const order = await body(request, schema);
  if (order.payment_method === 'cod') {
    if (order.city.length < 2) throw new ApiError(422, 'check_fields', 'Enter your town or city.', { city: 'Enter your town or city.' });
    if (order.address.length < 5) throw new ApiError(422, 'check_fields', 'Enter the street and building.', { address: 'Enter the street and building.' });
    const { zones } = await getCatalog();
    if (zones.length && !order.zone_id) throw new ApiError(422, 'check_fields', 'Choose a delivery area.', { zone_id: 'Choose a delivery area.' });
  }
  const receipt = await rpc<Receipt>('place_order', { p: { ...order, locale: 'en', user_id: await customerId(request) } });
  forgetCatalog();
  notifySoon(locals);
  return receipt;
});
