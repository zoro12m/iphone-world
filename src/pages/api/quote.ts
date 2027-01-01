import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { rpc } from '~/lib/supabase';
import type { Quote } from '~/lib/types';

const item = z.object({
  slug: z.string().max(120),
  qty: z.number().int().min(1).max(10),
  storage: z.string().max(40).nullable().default(null),
  color: z.string().max(60).nullable().default(null),
});
const some = <T extends z.ZodType>(one: T) => z.array(one).min(1, 'Your bag is empty. Add something first.').max(30, 'That is more than 30 different items. Split it into two orders.');
export const items = some(item);
/** In an order, each of them can have a note of its own. The prices do not depend on it. */
export const notedItems = some(item.extend({ note: field.text(160) }));

const schema = z.object({
  items,
  payment_method: z.enum(['cod', 'pickup']).default('cod'),
  zone_id: field.id.nullable().default(null),
  promo_code: field.text(40),
});

export const POST = endpoint('LIMIT_LOOKUPS', async ({ request }) => rpc<Quote>('price_order', { p: await body(request, schema) }));
