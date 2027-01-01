import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { notifySoon } from '~/lib/notify';
import { rpc } from '~/lib/supabase';
import { opens } from './track';

const said = z.string().trim().max(600, 'Keep this under 600 characters.').default('');
const schema = z.discriminatedUnion('what', [
  /** Another address or time, as long as it has not left. Whatever is empty stays as it was. */
  z.object({ ...opens, what: z.literal('change'), city: field.text(80), address: z.union([z.literal(''), z.string().trim().min(5, 'Enter the street and building.').max(300)]).default(''), best_time: field.text(80), second_phone: z.union([z.literal(''), field.phone]).default('') }),
  /** How it was, from 1 to 3, a few words, and a first name when they want to be quoted on the site. */
  z.object({ ...opens, what: z.literal('rate'), rating: z.number().int().min(1).max(3), said, name: field.text(60) }),
  /** Something is wrong with it: a message that says what it is about. */
  z.object({ ...opens, what: z.literal('problem'), said: said.refine((v) => v.length >= 5, 'Write a few words more, so we know what is wrong.') }),
]);

/** What a customer tells us on the page of their order or repair. Gives back how it stands now. */
export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const { number, phone, key, ...p } = await body(request, schema);
  const now = await rpc('customer_tells', { p_number: number, p_phone: phone, p_key: key, p });
  notifySoon(locals);
  return now;
});
