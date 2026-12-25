import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { requireOwner, requireStaff } from '~/lib/staff';
import { DbError, remove, rpc, select, update } from '~/lib/supabase';

/** What the shop bought, from whom, what it still owes, and how fast everything sells. All of it says what goods cost, so it is for the owner. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  requireOwner(await requireStaff(ctx));
  const p_words = (ctx.url.searchParams.get('q') ?? '').trim().slice(0, 60);
  const [buying, speed] = await Promise.all([rpc<object>('staff_buying', { p_words }), rpc('stock_speed', {})]);
  return { ...buying, speed };
});

const cost = z.number('Enter what one cost.').min(0, 'Enter what one cost.').max(100_000, 'That is too much.');
const paid = z.number('Enter how much you paid.').min(0, 'Enter how much you paid.').max(10_000_000, 'That is too much.');
const day = z.iso.date('Choose the day.').refine((d) => d >= '2015-01-01', 'Choose the day.');
const number = z.string().regex(/^BU-[A-Z0-9]{4,12}$/);
const change = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('purchase'), key: field.key, supplier: z.string().trim().max(80), phone: field.text(40), day, note: field.text(500), paid, pay_by: z.iso.date('Choose a date.').nullable(), ledger: z.boolean(),
    lines: z.array(z.object({
      product_id: field.id, storage: z.string().max(40).default(''), color: z.string().max(60).default(''),
      quantity: z.number('Enter how many.').int('Enter a whole number.').min(1, 'Enter how many.').max(10_000, 'That is too many.'), unit_cost: cost,
      imeis: z.array(z.string().trim().min(4, 'Check the IMEI numbers.').max(40, 'Check the IMEI numbers.')).max(200).default([]),
    })).min(1, 'Add what you bought.').max(200, 'Split this into two purchases.'),
  }),
  z.object({ type: z.literal('pay'), number, key: field.key, amount: paid, day, note: field.text(300), ledger: z.boolean() }),
  z.object({ type: z.literal('undo_payment'), id: field.id }),
  z.object({ type: z.literal('undo'), number }),
  z.object({ type: z.literal('supplier'), id: field.id, name: z.string().trim().min(1, 'Enter a name.').max(80), phone: field.text(40), note: field.text(500) }),
  z.object({ type: z.literal('supplier_delete'), id: field.id }),
]);

export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  requireOwner(staff);
  const c = await body(ctx.request, change, 120_000);
  const by = staff.name || `staff ${staff.id}`;
  switch (c.type) {
    case 'purchase': {
      const { type: _type, ...purchase } = c;
      const made = await rpc<{ number: string }>('save_purchase', { p: { ...purchase, by } });
      await clearPages(ctx);
      return made;
    }
    case 'pay':
      return { id: await rpc<number>('pay_purchase', { p_number: c.number, p_key: c.key, p_amount: c.amount, p_day: c.day, p_note: c.note, p_ledger: c.ledger, p_by: by }) };
    case 'undo_payment':
      await rpc('undo_payment', { p_id: c.id });
      return { ok: true };
    case 'undo':
      await rpc('undo_purchase', { p_number: c.number, p_by: by });
      await clearPages(ctx);
      return { ok: true };
    case 'supplier': {
      const { id, name, phone, note } = c;
      const found = await update(`suppliers?id=eq.${id}`, { name, phone, note }).catch((error) => {
        // 23505 is the database's word for "there is one like this already".
        if (error instanceof DbError && error.detail.includes('23505')) throw new ApiError(409, 'check_fields', 'Another supplier has that name.', { name: 'Another supplier has that name.' });
        throw error;
      });
      if (!found.length) throw new DbError('not_found', '', 404);
      return { ok: true };
    }
    case 'supplier_delete':
      if ((await select(`purchases?select=id&supplier_id=eq.${c.id}&limit=1`)).length) throw new DbError('supplier_used', '', 409);
      await remove(`suppliers?id=eq.${c.id}`);
      return { ok: true };
  }
});
