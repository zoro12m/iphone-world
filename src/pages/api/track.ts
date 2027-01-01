import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { rpc } from '~/lib/supabase';

/** Who may open it: whoever knows the phone number, or has the link of this order. */
export const opens = { number: z.string().trim().min(4, 'Enter your reference, like IW-7K2MQX.').max(20), phone: field.anyPhone.nullable().default(null), key: z.string().trim().regex(/^[0-9a-f]{12}$/).nullable().default(null) };
const schema = z.object(opens);

export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const { number, phone, key } = await body(request, schema);
  // A link whose key got lost on the way is no mistake of theirs.
  const found = phone || key ? await rpc('track', { p_number: number, p_phone: phone, ...(key && { p_key: key }) }) : null;
  if (!found) throw new ApiError(404, 'no_match', key ? 'This link does not open anything any more. Enter your reference and phone number.' : 'Nothing matches that reference and phone number. Check both and try again.');
  return found;
});
