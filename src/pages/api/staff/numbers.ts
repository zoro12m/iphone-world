import { endpoint } from '~/lib/api';
import { spanOf } from '~/lib/span';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

interface Worth { pieces?: number; cost?: number; uncosted?: number; price: number }
interface Numbers { people?: unknown; stock: Worth; stock_days: Worth[] }

/** Everything under "All numbers" that is not money of these days: when people buy, where they come from, what was looked at and not sold. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), all = await rpc<Numbers>('staff_numbers', spanOf(ctx.url.searchParams));
  if (staff.role === 'owner') return all;
  // What the goods cost, and who sold how much, is for the owner.
  const open = ({ cost: _cost, uncosted: _uncosted, ...worth }: Worth) => worth, { people: _people, ...rest } = all;
  return { ...rest, stock: open(all.stock), stock_days: all.stock_days.map(open) };
});
