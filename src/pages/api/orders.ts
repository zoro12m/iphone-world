import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { forgetCatalog, getCatalog } from '~/lib/catalog';
import { placeOrder } from '~/lib/ledger';
import { notifySoon } from '~/lib/notify';
import { getShop } from '~/lib/shop';
import { customerId } from '~/lib/supabase';
import { notedItems } from './quote';

const maybePhone = z.union([z.literal(''), field.phone]).default('');

const schema = z.object({
  key: field.key,
  name: field.name,
  phone: field.phone,
  email: field.email,
  payment_method: z.enum(['cod', 'pickup'], 'Choose how you want to get your order.'),
  zone_id: field.id.nullable().default(null),
  city: field.text(80),
  address: field.text(300),
  notes: field.text(500),
  promo_code: field.text(40),
  /** What the customer saw when they placed the order. When it is no longer that, they are asked again. */
  expected_total: z.number().min(0).max(10_000_000),
  items: notedItems,
  pay_how: z.enum(['cash', 'whish', 'omt'], 'Choose how you pay.').default('cash'),
  /** What somebody adds only when it matters for this order. */
  second_phone: maybePhone, best_time: field.text(80), change_for: field.text(30), for_name: field.text(80), for_phone: maybePhone,
  offers: z.boolean().default(false),
});

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const { second_phone, best_time, change_for, for_name, for_phone, offers, ...order } = await body(request, schema);
  if (order.payment_method === 'cod') {
    if (order.city.length < 2) throw new ApiError(422, 'check_fields', 'Enter your town or city.', { city: 'Enter your town or city.' });
    if (order.address.length < 5) throw new ApiError(422, 'check_fields', 'Enter the street and building.', { address: 'Enter the street and building.' });
    const { zones } = await getCatalog();
    if (zones.length && !order.zone_id) throw new ApiError(422, 'check_fields', 'Choose a delivery area.', { zone_id: 'Choose a delivery area.' });
  }
  const { pay } = await getShop();
  if (order.pay_how !== 'cash' && !pay[order.pay_how]) throw new ApiError(422, 'check_fields', 'We do not take that way to pay any more. Choose cash.', { pay_how: 'Choose cash.' });
  const facts = Object.fromEntries(Object.entries({ second_phone, best_time, change_for: order.payment_method === 'cod' && order.pay_how === 'cash' ? change_for : '', for_name, for_phone, offers }).filter(([, value]) => value));
  const receipt = await placeOrder({ ...order, facts, locale: 'en', user_id: await customerId(request) });
  forgetCatalog();
  notifySoon(locals);
  return receipt;
});
