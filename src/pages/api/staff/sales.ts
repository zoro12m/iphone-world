import { endpoint } from '~/lib/api';
import { shopDay } from '~/lib/day';
import { kindOf, type Kind } from '~/lib/kind';
import { spanOf } from '~/lib/span';
import { requireStaff } from '~/lib/staff';
import { rpc, select } from '~/lib/supabase';

interface Total { sales: number; profit?: number; uncosted?: number }
interface Good { name: string; quantity: number; sales: number; profit: number | null }
interface Counted { totals: Record<'now' | 'before', Total>; days: { day: string; sales: number }[]; goods?: Good[] }
/** What was sold, by what it is. `profit` is for the owner, and leaves out what has no cost. */
export interface SoldKind { kind: string; quantity: number; sales: number; profit?: number }

const names: Record<Kind, string> = { phone: 'Phones', audio: 'AirPods and audio', power: 'Chargers and cables', case: 'Cases and protection', other: 'Everything else' };

/** What was collected this month so far. The sales of every answer hold the last 30 days, so only the last day of a long month is asked for by itself. */
async function monthSoFar(days: Counted['days']): Promise<number> {
  const today = shopDay(), past = Number(today.slice(8));
  if (past > 30) return Number((await rpc<Counted>('staff_sales', { p_days: past })).totals.now.sales);
  return days.filter((d) => d.day.slice(0, 7) === today.slice(0, 7)).reduce((n, d) => n + Number(d.sales), 0);
}

/** Money that is in, what still has to come in, best sellers, and what visitors looked for. Added up in the database, so it stays quick. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), owner = staff.role === 'owner';
  const span = spanOf(ctx.url.searchParams);
  const [{ goods = [], ...sales }, visitors, goal] = await Promise.all([
    rpc<Counted>('staff_sales', span), rpc('staff_counts', span),
    // What the owner wants to reach is theirs alone.
    owner && !span.p_until ? select<{ value: unknown }>('settings?select=value&key=eq.monthGoal').then(([s]) => Number(s?.value) || 0) : 0,
  ]);
  // Profit says what the goods cost, so only the owner gets it.
  if (!owner) for (const total of Object.values(sales.totals)) { delete total.profit; delete total.uncosted; }
  const kinds = new Map<Kind, SoldKind>();
  for (const g of goods) {
    const kind = kindOf(g.name), k = kinds.get(kind) ?? { kind: names[kind], quantity: 0, sales: 0, ...(owner && { profit: 0 }) };
    k.quantity += g.quantity; k.sales += Number(g.sales);
    if (owner) k.profit! += Number(g.profit ?? 0);
    kinds.set(kind, k);
  }
  return { ...sales, kinds: [...kinds.values()].sort((a, b) => b.sales - a.sales), visitors, ...(goal > 0 && { month: { goal, now: await monthSoFar(sales.days) } }) };
});
