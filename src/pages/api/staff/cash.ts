import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { shopDay } from '~/lib/day';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

/** What came in on a day and how it was paid, the last time the drawer was counted, and the last two weeks. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const day = z.iso.date().safeParse(ctx.url.searchParams.get('day'));
  return rpc('cash_day', { p_day: day.success ? day.data : shopDay() });
});

const money = z.number('Enter an amount.').min(0, 'Enter an amount.').max(10_000_000, 'That is too much.');
/** Somebody counted the drawer. What came in is worked out by the database, never sent along. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const p = await body(ctx.request, z.object({ day: z.iso.date('Choose the day.'), start: money, taken: money, counted: money, note: z.string().trim().max(300, 'Keep this under 300 characters.').default('') }));
  return rpc('staff_close_cash', { p: { ...p, by: staff.name || `staff ${staff.id}` } });
});
