import { endpoint } from '~/lib/api';
import { like, searchWords, work, type Work } from '~/lib/desk-rows';
import { requireStaff } from '~/lib/staff';
import { select } from '~/lib/supabase';

/** Finds an order, repair or trade-in of any age by reference, name or phone. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  const kind = ctx.url.searchParams.get('kind') as Work;
  const words = searchWords(ctx.url.searchParams.get('q') ?? '');
  if (!Object.hasOwn(work, kind) || words.length < 3) return [];
  // "+961 70 123 456" and "070123456" find the number however it was written.
  const digits = words.replace(/\D/g, '').replace(/^(00)?961/, '').replace(/^0+/, '');
  const phone = digits.length >= 4 ? `,phone.ilike.${like(digits.split('').join('*'))}` : '';
  return select(`${work[kind].from}?select=${work[kind].columns}&or=(number.ilike.${like(words)},customer_name.ilike.${like(words)}${phone})&order=created_at.desc&limit=50`);
});
