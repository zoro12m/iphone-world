import { endpoint } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

/** Sales, best sellers and customers. Added up in the database, so it stays quick with any number of orders. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const days = Number(ctx.url.searchParams.get('days'));
  return rpc('staff_sales', { p_days: [1, 7, 30].includes(days) ? days : 7 });
});
