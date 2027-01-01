import { endpoint } from '~/lib/api';
import { money } from '~/lib/money';
import { requireOwner, requireStaff } from '~/lib/staff';
import { select } from '~/lib/supabase';

interface Said { id: number; at: string; by_name: string; what: string; about: string; was: string }
interface Price { id: number; at: string; by_name: string | null; why: string; before: { price?: number }; after: { price?: number }; product: { name_en: string } | null }

const why: Record<string, string> = { offer: 'Offer', offer_over: 'End of an offer', many: 'Many prices' };
const price = (p: Price): Said => ({
  id: -p.id, at: p.at, by_name: p.by_name ?? '', what: why[p.why] ?? 'Price', about: `${p.product?.name_en ?? 'A product'}: ${money(Number(p.after.price))}`,
  was: p.before.price === undefined || Number(p.before.price) === Number(p.after.price) ? '' : money(Number(p.before.price)),
});

/** Who changed what: settings, prices, accounts. The newest first, for the owner. Orders, repairs and the stock book say it themselves. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  requireOwner(await requireStaff(ctx));
  const [said, prices] = await Promise.all([
    select<Said>('staff_log?select=id,at,by_name,what,about,was&order=id.desc&limit=200'),
    select<Price>('price_book?select=id,at,by_name,why,before,after,product:products(name_en)&order=id.desc&limit=200'),
  ]);
  return { list: [...said, ...prices.map(price)].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 200) };
});
