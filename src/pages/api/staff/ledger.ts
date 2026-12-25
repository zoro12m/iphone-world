import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { ledgerOn, look, mailAgain, startLink, stopLink } from '~/lib/ledger';
import { requireOwner, requireStaff } from '~/lib/staff';
import { DbError, rpc, update } from '~/lib/supabase';
import { newSlug, product } from './desk';

const phone = z.string().min(1).max(80);
/** Several only when they are all the same. */
const phones = z.array(phone).min(1).max(50, 'Put at most 50 in the shop at once.').refine((list) => new Set(list).size === list.length);
const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), email: z.string().trim().toLowerCase().pipe(z.email('Check the email address.').max(200)) }),
  z.object({ type: z.literal('mail') }),
  z.object({ type: z.literal('stop') }),
  z.object({ type: z.literal('look') }),
  z.object({ type: z.literal('new'), phones, product }),
  z.object({ type: z.literal('add'), phones, product_id: field.id, storage: field.text(20), color: field.text(40), counted: z.boolean() }),
  z.object({ type: z.literal('take_out'), phone }),
  z.object({ type: z.literal('skip'), phones, skipped: z.boolean() }),
]);

/** Phones of the shop's money ledger, and the link to it: src/lib/ledger.ts. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  if (!ledgerOn()) throw new ApiError(503, 'ledger_not_set_up', 'The link with your ledger is not set up yet.');
  const c = await body(ctx.request, schema, 60_000);
  const by = staff.name || `staff ${staff.id}`;
  switch (c.type) {
    case 'start':
      requireOwner(staff);
      await startLink(c.email);
      return { ok: true };
    case 'mail':
      requireOwner(staff);
      await mailAgain();
      return { ok: true };
    case 'stop':
      requireOwner(staff);
      await stopLink();
      return { ok: true };
    case 'look':
      // Two people who tap at the same moment need one look. The answer is in the desk, which loads again after this.
      await look({ every: 2 });
      return { ok: true };
    case 'new': {
      const { cost_price, ...rest } = c.product;
      const p = { ...rest, slug: await newSlug('products', rest.name_en), ...(staff.role === 'owner' && cost_price !== undefined ? { cost_price } : {}) };
      const id = await rpc<number>('ledger_put', { p_phones: c.phones, p: { product: p }, p_by: by });
      await clearPages(ctx);
      return { id };
    }
    case 'add': {
      const { product_id, storage, color, counted } = c;
      const id = await rpc<number>('ledger_put', { p_phones: c.phones, p: { product_id, storage, color, counted }, p_by: by });
      await clearPages(ctx);
      return { id };
    }
    case 'take_out':
      await rpc('ledger_take_out', { p_phone: c.phone, p_by: by });
      await clearPages(ctx);
      return { ok: true };
    case 'skip': {
      const list = c.phones.map((id) => `"${id.replace(/[\\"]/g, '\\$&')}"`).join(',');
      if (!(await update(`ledger_phones?id=in.(${encodeURIComponent(list)})&product_id=is.null`, { skipped: c.skipped })).length) throw new DbError('not_found', '', 404);
      return { ok: true };
    }
  }
});
