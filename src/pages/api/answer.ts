import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { forgetCatalog } from '~/lib/catalog';
import { notifySoon } from '~/lib/notify';
import { rpc } from '~/lib/supabase';
import { opens } from './track';

const schema = z.object({ ...opens, answer: z.enum(['cancel', 'yes', 'no']), /** The price or the offer they saw when they tapped. */ amount: z.number().min(0).max(1_000_000).nullable().default(null) });

/** A customer cancels what nobody has started yet, or says yes or no to a price. Gives back how it stands now. */
export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const { number, phone, key, answer, amount } = await body(request, schema);
  const now = await rpc('customer_answer', { p_number: number, p_phone: phone, p_key: key, p_answer: answer, p_amount: amount });
  // What was in a cancelled order can be sold again.
  if (answer === 'cancel') forgetCatalog();
  notifySoon(locals);
  return now;
});
