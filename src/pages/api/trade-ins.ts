import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { getCatalog } from '~/lib/catalog';
import { notifySoon } from '~/lib/notify';
import { customerId, rpc } from '~/lib/supabase';
import { conditions, estimate } from '~/lib/trade-in';

const schema = z.object({
  key: field.key,
  name: field.name,
  phone: field.phone,
  model: z.string().trim().min(2, 'Choose your model.').max(60),
  storage: z.string().trim().min(2, 'Choose the storage size.').max(20),
  condition: z.enum(conditions.map((c) => c.slug), 'Choose the condition.'),
  battery: field.text(20),
  /** The phone they would like for it. Staff read it, and nothing is worked out with it. */
  wanted: field.text(120),
});

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const t = await body(request, schema);
  // The stored estimate is worked out here. A figure sent by the browser is never trusted.
  const base = (await getCatalog()).tradeInValues.find((v) => v.model === t.model && v.storage === t.storage)?.value;
  const range = base === undefined ? { low: null, high: null } : estimate(Number(base), t.condition, t.battery);
  const result = await rpc('request_trade_in', { p: { ...t, ...range, user_id: await customerId(request) } });
  notifySoon(locals);
  return result;
});
