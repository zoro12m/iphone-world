import { ApiError, endpoint } from '~/lib/api';
import { customerId, rpc } from '~/lib/supabase';

export const GET = endpoint('LIMIT_LOOKUPS', async ({ request }) => {
  const user = await customerId(request);
  if (!user) throw new ApiError(401, 'sign_in', 'Sign in to see your orders.');
  return rpc('my_activity', { p_user: user });
});
