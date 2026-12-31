import { z } from 'zod';
import { lastVisitDay, repairs } from '~/config/services';
import { body, endpoint, field } from '~/lib/api';
import { requireStaff } from '~/lib/staff';
import { rpc, update } from '~/lib/supabase';

const schema = z.object({
  key: field.key,
  name: z.string().trim().min(2, 'Enter their name.').max(80, 'That name is too long.'),
  phone: field.phone,
  // Any phone somebody brings in, not only an iPhone.
  model: z.string().trim().min(2, 'Enter which phone it is.').max(60),
  services: z.array(z.enum(repairs.map((r) => r.slug))).min(1, 'Choose what needs fixing.').max(8),
  details: field.text(800),
  here: z.boolean(),
  quote: z.number('Enter the price as a number.').min(0).max(100_000).nullable().default(null),
  date: z.union([z.literal(''), z.iso.date('Choose the day.').refine((d) => d <= lastVisitDay(), 'Choose a day in the next 12 months.')]).default(''),
  time: z.string().trim().max(20).default(''),
});

/**
 * A repair that came by WhatsApp, by phone or over the counter. Most of them do, because a repair on the site is one message. It goes through the same function as a
 * booking of the site, so it has a reference the customer can follow, a paper, and counts as earned when they collect it.
 */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), { here, quote, ...asked } = await body(ctx.request, schema);
  const booked = await rpc<{ number: string; status: string }>('book_repair', { p: asked });
  // Staff wrote it down themselves, so nobody has to be told about it.
  await update(`notifications?ref=eq.${booked.number}&kind=eq.repair&sent_at=is.null`, { sent_at: new Date().toISOString() });
  const status = here ? 'received' : asked.date ? 'visit_confirmed' : 'booked';
  // A second try after a lost connection finds it there already, perhaps further on, and leaves it as it is.
  if (booked.status === 'booked' && (status !== 'booked' || quote !== null)) await rpc('staff_update_repair', { p_number: booked.number, p_status: status, p_quote: quote, p_by: staff.name || `staff ${staff.id}`, p_date: asked.date || null, p_time: asked.time || null });
  return { number: booked.number };
});
