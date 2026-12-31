import { z } from 'zod';
import { statusText } from '~/config/services';
import { ApiError, endpoint } from '~/lib/api';
import { shopDay } from '~/lib/day';
import { requireOwner, requireStaff } from '~/lib/staff';
import { selectAll } from '~/lib/supabase';
import { csv } from '~/lib/table';

interface Row { number: string; created_at: string; status: string; customer_name: string; phone: string; city: string | null; address: string | null; payment_method: string; subtotal: number; discount: number; delivery_fee: number; total: number; promo_code: string | null; order_items: { name: string; quantity: number; storage: string | null; color: string | null }[] }

/** All orders as a table for a spreadsheet or a bookkeeper. It holds customers, so it is for the owner only. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  requireOwner(await requireStaff(ctx));
  const from = z.iso.date().safeParse(ctx.url.searchParams.get('from')), rest = from.success ? `&created_at=gte.${from.data}` : '';
  if (ctx.url.searchParams.has('from') && !from.success) throw new ApiError(422, 'check_fields', 'Choose the day.');
  const orders = await selectAll<Row>(`orders?select=number,created_at,status,customer_name,phone,city,address,payment_method,subtotal,discount,delivery_fee,total,promo_code,order_items(name,quantity,storage,color)${rest}&order=id.desc`);
  return new Response(csv([
    ['Reference', 'Day', 'Status', 'Customer', 'Phone', 'How', 'Town', 'Address', 'Items', 'Items $', 'Discount $', 'Delivery $', 'Total $', 'Code'],
    ...orders.map((o) => [o.number, shopDay(new Date(o.created_at)), statusText[o.status] ?? o.status, o.customer_name, o.phone, o.payment_method === 'pickup' ? 'Pick up' : 'Delivery', o.city, o.address,
      o.order_items.map((i) => `${i.quantity} x ${[i.name, i.storage, i.color].filter(Boolean).join(', ')}`).join('; '), Number(o.subtotal), Number(o.discount), Number(o.delivery_fee), Number(o.total), o.promo_code]),
  ]), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="iphone-world-orders-${shopDay()}.csv"` } });
});
