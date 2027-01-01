import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { customerId, removeCustomer, rpc } from '~/lib/supabase';

const signIn = () => new ApiError(401, 'sign_in', 'Sign in again, then try once more.');

/** Everything the shop keeps about this account, as a file. */
export const GET = endpoint('LIMIT_WRITES', async ({ request }) => {
  const user = await customerId(request);
  if (!user) throw signIn();
  const data = await rpc<object>('my_data', { p_user: user });
  return new Response(JSON.stringify({ shop: 'iPhone World', made_at: new Date().toISOString(), ...data }, null, 2), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
});

/** Takes the account away. What is finished forgets the name and the number at once. What is still open stays with the shop until it is done. */
export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const user = await customerId(request);
  if (!user) throw signIn();
  await body(request, z.object({ sure: z.literal(true) }));
  await rpc('erase_account', { p_user: user });
  await removeCustomer(user);
  return { ok: true };
});
