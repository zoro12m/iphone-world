import { endpoint } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

interface Total { profit?: number; uncosted?: number }

/** Money that is in, what still has to come in, best sellers, and what visitors looked for. Added up in the database, so it stays quick. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const asked = Number(ctx.url.searchParams.get('days'));
  const p_days = [1, 7, 30].includes(asked) ? asked : 7;
  const [sales, visitors] = await Promise.all([rpc<{ totals: Record<'now' | 'before', Total> }>('staff_sales', { p_days }), rpc('staff_counts', { p_days })]);
  // Profit says what the goods cost, so only the owner gets it.
  if (staff.role !== 'owner') for (const total of Object.values(sales.totals)) { delete total.profit; delete total.uncosted; }
  return { ...sales, visitors };
});
