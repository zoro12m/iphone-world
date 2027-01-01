import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { iphones } from '~/lib/fit';
import { money } from '~/lib/money';
import { notifySoon } from '~/lib/notify';
import { insert, rpc } from '~/lib/supabase';

const schema = z.discriminatedUnion('kind', [
  // A pre-owned iPhone that is not here today. Without a model: any of them.
  z.object({ kind: z.literal('used'), phone: field.phone, model: z.string().refine((m) => !m || iphones.includes(m), 'Choose your iPhone.').default(''), most: z.number('Enter a number.').min(1, 'Enter a number.').max(100_000, 'That is too much.').nullable().default(null) }),
  // Something the shop has, once it costs less. What it costs now is read from the database.
  z.object({ kind: z.literal('price'), phone: field.phone, slug: z.string().max(120), storage: field.text(40) }),
]);

/** Somebody leaves their number for a pre-owned iPhone, or for a lower price. Staff see it in the desk and write to them. */
export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const wish = await body(request, schema);
  await rpc('add_wish', { p: wish });
  if (wish.kind === 'used') {
    // The alert says what somebody looks for, never who it is.
    await insert('notifications', { kind: 'wish', ref: 'waiting', body: `Somebody looks for a pre-owned ${wish.model || 'iPhone'}${wish.most ? `, up to ${money(wish.most)}` : ''}\nOpen the desk to see who.` });
    notifySoon(locals);
  }
  return { ok: true };
});
