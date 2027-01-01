import { z } from 'zod';
import { lastVisitDay, repairModels, repairs, visitTimes } from '~/config/services';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { noVisit } from '~/lib/hours';
import { getShop } from '~/lib/shop';
import { notifySoon } from '~/lib/notify';
import { customerId, rpc } from '~/lib/supabase';

const slugs = repairs.map((r) => r.slug);
const today = () => new Date(Date.now() - 12 * 3_600_000).toISOString().slice(0, 10);

const schema = z.object({
  key: field.key,
  name: field.name,
  phone: field.phone,
  model: z.string().refine((m) => repairModels.includes(m), 'Choose your model.'),
  services: z.array(z.enum(slugs)).min(1, 'Choose what needs fixing.').max(8),
  details: field.text(800),
  date: z.union([z.literal(''), z.iso.date('Choose a date.').refine((d) => d >= today(), 'Choose today or a later date.').refine((d) => d <= lastVisitDay(), 'Choose a day in the next 12 months.')]).default(''),
  time: z.union([z.literal(''), z.enum(visitTimes)]).default(''),
});

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const booking = await body(request, schema), shut = booking.date && noVisit(await getShop(), booking.date);
  if (shut) throw new ApiError(400, 'closed', shut, { date: shut });
  const result = await rpc('book_repair', { p: { ...booking, user_id: await customerId(request) } });
  notifySoon(locals);
  return result;
});
