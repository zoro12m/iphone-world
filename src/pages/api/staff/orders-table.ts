import { z } from 'zod';
import { statusText } from '~/config/services';
import { ApiError, endpoint } from '~/lib/api';
import { shopDay } from '~/lib/day';
import { note, requireOwner, requireStaff } from '~/lib/staff';
import { selectAll } from '~/lib/supabase';
import { csv } from '~/lib/table';

interface Row { number: string; created_at: string; status: string; customer_name: string; phone: string; city: string | null; address: string | null; payment_method: string; subtotal: number; discount: number; delivery_fee: number; total: number; promo_code: string | null; order_items: { name: string; quantity: number; storage: string | null; color: string | null }[] }

/** Orders as a table for a spreadsheet or a bookkeeper: of one time, from the first day to the last, or all of them. It holds customers, so it is for the owner only. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  requireOwner(staff);
  const day = (name: string) => {
    const asked = ctx.url.searchParams.get(name);
    if (!asked) return null;
    const read = z.iso.date().safeParse(asked);
    if (!read.success) throw new ApiError(422, 'check_fields', 'Choose the day.');
    return read.data;
  };
  const from = day('from'), to = day('to');
  // A day begins and ends in Lebanon, not in London.
  const at = (d: string) => encodeURIComponent(`${d} 00:00 Asia/Beirut`), after = (d: string) => new Date(Date.parse(d) + 86_400_000).toISOString().slice(0, 10);
  const rest = `${from ? `&created_at=gte.${at(from)}` : ''}${to ? `&created_at=lt.${at(after(to))}` : ''}`;
  const orders = await selectAll<Row>(`orders?select=number,created_at,status,customer_name,phone,city,address,payment_method,subtotal,discount,delivery_fee,total,promo_code,order_items(name,quantity,storage,color)${rest}&order=created_at.desc,id.desc`, 1000);
  note(ctx, staff, 'Took the orders as a table', from ? `From ${from}${to ? ` to ${to}` : ''}` : 'All of them');
  return new Response(csv([
    ['Reference', 'Day', 'Status', 'Customer', 'Phone', 'How', 'Town', 'Address', 'Items', 'Items $', 'Discount $', 'Delivery $', 'Total $', 'Code'],
    ...orders.map((o) => [o.number, shopDay(new Date(o.created_at)), statusText[o.status] ?? o.status, o.customer_name, o.phone, o.payment_method === 'pickup' ? 'Pick up' : 'Delivery', o.city, o.address,
      o.order_items.map((i) => `${i.quantity} x ${[i.name, i.storage, i.color].filter(Boolean).join(', ')}`).join('; '), Number(o.subtotal), Number(o.discount), Number(o.delivery_fee), Number(o.total), o.promo_code]),
  ]), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="iphone-world-orders-${[from, to ?? shopDay()].filter(Boolean).join('-to-')}.csv"` } });
});
