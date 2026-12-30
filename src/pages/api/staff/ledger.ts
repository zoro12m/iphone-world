import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { ledgerOn, look, mailAgain, startLink, stopLink } from '~/lib/ledger';
import { requireOwner, requireStaff } from '~/lib/staff';
import { DbError, rpc, select, update } from '~/lib/supabase';
import { product, saveFilm, withSlug } from './desk';

const phone = z.string().min(1).max(80);
/** Several only when they are all the same. */
const phones = z.array(phone).min(1).max(50, 'Put at most 50 in the shop at once.').refine((list) => new Set(list).size === list.length);
const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), email: z.string().trim().toLowerCase().pipe(z.email('Check the email address.').max(200)) }),
  z.object({ type: z.literal('mail') }),
  z.object({ type: z.literal('stop') }),
  z.object({ type: z.literal('look') }),
  z.object({ type: z.literal('new'), phones, product }),
  // A few at a time: each takes two questions to the database, and the free plan of Cloudflare allows 50 and little work in one request.
  z.object({ type: z.literal('many'), items: z.array(z.object({ phones, product })).min(1).max(8) }),
  z.object({ type: z.literal('add'), phones, product_id: field.id, storage: field.text(20), color: field.text(40), counted: z.boolean() }),
  z.object({ type: z.literal('take_out'), phone }),
  z.object({ type: z.literal('skip'), phones, skipped: z.boolean() }),
  // About what the ledger was asked to write down: ask once more, say that a difference is fine, or send what it never heard of.
  z.object({ type: z.literal('again'), id: z.uuid() }),
  z.object({ type: z.literal('fine'), id: z.uuid() }),
  z.object({ type: z.literal('send'), ref: z.string().regex(/^(IW|RP)-[A-Z0-9]{4,12}$/), /** Somebody wrote it in the ledger by hand. */ there: z.boolean().default(false) }),
  // The customer got another phone of the same kind.
  z.object({ type: z.literal('swap'), from: phone, to: phone }),
]);

/** Those phones, the way the Data API reads a list. */
const these = (ids: string[]) => `ledger_phones?id=in.(${encodeURIComponent(ids.map((id) => `"${id.replace(/[\\"]/g, '\\$&')}"`).join(','))})`;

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
      const { cost_price, video_url, ...rest } = c.product;
      const p = { ...rest, ...(staff.role === 'owner' && cost_price !== undefined ? { cost_price } : {}) };
      const id = await withSlug('products', rest.name_en, (slug) => rpc<number>('ledger_put', { p_phones: c.phones, p: { product: { ...p, slug } }, p_by: by }));
      await saveFilm(id, video_url);
      await clearPages(ctx);
      return { id };
    }
    case 'many': {
      const put: string[] = [];
      try {
        for (const it of c.items) {
          const { cost_price: _cost, video_url: _film, ...rest } = it.product;
          try {
            await withSlug('products', rest.name_en, (slug) => rpc<number>('ledger_put', { p_phones: it.phones, p: { product: { ...rest, slug } }, p_by: by }));
            put.push(...it.phones);
          } catch (error) {
            // One that was sold in the meantime does not stop the others. The desk says which.
            if (!(error instanceof DbError) || !['phone_gone', 'phone_in_shop'].includes(error.reason)) throw error;
            // Sent before, and the answer got lost: it is where it should be.
            if (error.reason === 'phone_in_shop') put.push(...(await select<{ id: string }>(`${these(it.phones)}&product_id=not.is.null&select=id`)).map((f) => f.id));
          }
        }
      } finally {
        if (put.length) await clearPages(ctx);
      }
      return { put };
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
      if (!(await update(`${these(c.phones)}&product_id=is.null`, { skipped: c.skipped })).length) throw new DbError('not_found', '', 404);
      return { ok: true };
    }
    case 'again':
    case 'fine': {
      const [r] = await select<{ payment_id: number | null }>(`ledger_requests?select=payment_id&id=eq.${c.id}&over=is.false`);
      if (!r) throw new DbError('not_found', '', 404);
      // What the shop pays its suppliers is the owner's business only.
      if (r.payment_id !== null) requireOwner(staff);
      if (c.type === 'fine') await update(`ledger_requests?id=eq.${c.id}`, { fine: true });
      else {
        await rpc('ledger_ask_again', { p_id: c.id });
        await look({ seconds: 6 });
      }
      return { ok: true };
    }
    case 'send':
      await rpc('ledger_send', { p_ref: c.ref, p_there: c.there });
      if (!c.there) await look({ seconds: 6 });
      return { ok: true };
    case 'swap':
      await rpc('ledger_swap', { p_from: c.from, p_to: c.to, p_by: by });
      await clearPages(ctx);
      return { ok: true };
  }
});
