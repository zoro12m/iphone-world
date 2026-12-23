import { endpoint } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  return rpc('staff_customers', {});
});
