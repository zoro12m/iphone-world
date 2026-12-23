import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { rpc } from '~/lib/supabase';
import type { Quote } from '~/lib/types';

export const items = z
  .array(
    z.object({
      slug: z.string().max(120),
      qty: z.number().int().min(1).max(10),
      storage: z.string().max(40).nullable().default(null),
      color: z.string().max(60).nullable().default(null),
    }),
  )
  .min(1, 'Your bag is empty. Add something first.')
  .max(30, 'That is more than 30 different items. Split it into two orders.');

const schema = z.object({
  items,
  payment_method: z.enum(['cod', 'pickup']).default('cod'),
  zone_id: z.number().int().nullable().default(null),
  promo_code: field.text(40),
});

export const POST = endpoint('LIMIT_LOOKUPS', async ({ request }) => rpc<Quote>('price_order', { p: await body(request, schema) }));
