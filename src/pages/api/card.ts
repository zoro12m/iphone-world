import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import type { Card } from '~/lib/gift';
import { getShop } from '~/lib/shop';
import { rpc } from '~/lib/supabase';

/** The gift card of a phone number: how many places are full. Never whose it is, or what they bought. */
async function look(args: { p_card?: string; p_number?: string; p_phone?: string }, message: string) {
  if (!(await getShop()).giftCard) throw new ApiError(404, 'card_off', 'There is no gift card at the moment.');
  const card = await rpc<Card | null>('gift_card', args);
  if (!card) throw new ApiError(404, 'no_card', message);
  return card;
}

const mine = z.object({ number: z.string().trim().min(4, 'Enter the reference of an order, like IW-7K2MQX.').max(20), phone: field.anyPhone, card: z.uuid().optional() });

/** Guessing a reference is as slow here as in tracking. */
export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const { number, phone, card } = await body(request, mine);
  return look({ p_number: number, p_phone: phone, ...(card && { p_card: card }) }, 'No order matches that reference and phone number. Check both and try again.');
});

export const GET = endpoint('LIMIT_LOOKUPS', async ({ url }) => {
  const id = z.uuid().safeParse(url.searchParams.get('id'));
  if (!id.success) throw new ApiError(404, 'no_card', 'We could not find that card.');
  return look({ p_card: id.data }, 'We could not find that card.');
});
