import { z } from 'zod';
import { ApiError, endpoint } from '~/lib/api';
import { kindOf, type Kind } from '~/lib/kind';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

interface Total { profit?: number; uncosted?: number }
interface Good { name: string; quantity: number; sales: number; profit: number | null }
/** What was sold, by what it is. `profit` is for the owner, and leaves out what has no cost. */
export interface SoldKind { kind: string; quantity: number; sales: number; profit?: number }

const DAY = 86_400_000, names: Record<Kind, string> = { phone: 'Phones', audio: 'AirPods and audio', power: 'Chargers and cables', case: 'Cases and protection', other: 'Everything else' };
const date = z.iso.date();

/** The last day and how many there are: the last 1, 7 or 30, or from one day to another. */
function asked(q: URLSearchParams): { p_days: number; p_until?: string } {
  if (!q.has('from')) { const days = Number(q.get('days')); return { p_days: [1, 7, 30].includes(days) ? days : 7 }; }
  const from = date.safeParse(q.get('from')), to = date.safeParse(q.get('to'));
  if (!from.success || !to.success) throw new ApiError(422, 'check_fields', 'Choose the first and the last day.');
  const p_days = Math.round((Date.parse(to.data) - Date.parse(from.data)) / DAY) + 1;
  if (p_days < 1) throw new ApiError(422, 'check_fields', 'The last day is before the first one.');
  if (p_days > 366) throw new ApiError(422, 'check_fields', 'Choose a year at most.');
  return { p_days, p_until: to.data };
}

/** Money that is in, what still has to come in, best sellers, and what visitors looked for. Added up in the database, so it stays quick. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), owner = staff.role === 'owner';
  const span = asked(ctx.url.searchParams);
  const [{ goods = [], ...sales }, visitors] = await Promise.all([rpc<{ totals: Record<'now' | 'before', Total>; goods?: Good[] }>('staff_sales', span), rpc('staff_counts', span)]);
  // Profit says what the goods cost, so only the owner gets it.
  if (!owner) for (const total of Object.values(sales.totals)) { delete total.profit; delete total.uncosted; }
  const kinds = new Map<Kind, SoldKind>();
  for (const g of goods) {
    const kind = kindOf(g.name), k = kinds.get(kind) ?? { kind: names[kind], quantity: 0, sales: 0, ...(owner && { profit: 0 }) };
    k.quantity += g.quantity; k.sales += Number(g.sales);
    if (owner) k.profit! += Number(g.profit ?? 0);
    kinds.set(kind, k);
  }
  return { ...sales, kinds: [...kinds.values()].sort((a, b) => b.sales - a.sales), visitors };
});
