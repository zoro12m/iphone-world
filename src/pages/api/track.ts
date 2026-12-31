import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { rpc } from '~/lib/supabase';

const schema = z.object({ number: z.string().trim().min(4, 'Enter your reference, like IW-7K2MQX.').max(20), phone: field.anyPhone });

export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const { number, phone } = await body(request, schema);
  const found = await rpc('track', { p_number: number, p_phone: phone });
  if (!found) throw new ApiError(404, 'no_match', 'Nothing matches that reference and phone number. Check both and try again.');
  return found;
});
