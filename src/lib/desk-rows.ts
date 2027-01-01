import { select, selectAll } from './supabase';

/** The three kinds of work staff do for customers: what to read, and which statuses mean it is finished. */
export const work = {
  orders: {
    from: 'orders',
    columns: 'number,link_key,customer_name,phone,email,city,address,notes,admin_note,subtotal,discount,promo_code,total,zone_id,delivery_fee,payment_method,source,has_price_on_request,status,history,created_at,updated_at,facts,pay_how,paid_on,expected,courier_url,cancel_reason,responsible,remind_at,remind_text,delivered_at,asked_at,rating,rating_said,rating_name,order_items(id,product_id,name,quantity,storage,color,unit_price,price_on_request,note,returned,refunded,warranty_until)',
    done: 'delivered,cancelled',
  },
  repairs: {
    from: 'repair_bookings',
    columns: 'number,link_key,customer_name,phone,model,services,details,came_in,preferred_date,preferred_time,estimate,quote,status,history,created_at,updated_at,pay_how,responsible,remind_at,remind_text,warranty_until,asked_at,rating,rating_said,rating_name',
    done: 'collected,cancelled',
  },
  tradeIns: {
    from: 'trade_in_requests',
    columns: 'number,link_key,customer_name,phone,model,storage,condition,battery,estimate_low,estimate_high,offer,offer_until,wanted,status,history,created_at,updated_at,responsible,remind_at,remind_text',
    done: 'completed,declined,cancelled',
  },
} as const;
export type Work = keyof typeof work;

/** Everything unfinished, however old, and the latest finished ones. An open order can never drop off the end of the list. */
export async function openAndRecent(kind: Work) {
  const { from, columns, done } = work[kind];
  const [open, finished] = await Promise.all([
    selectAll(`${from}?select=${columns}&status=not.in.(${done})&order=created_at.desc,number`),
    select(`${from}?select=${columns}&status=in.(${done})&order=created_at.desc&limit=40`),
  ]);
  return [...open, ...finished];
}

/** Text somebody typed, safe inside a filter: letters, digits, spaces and dashes in any language. */
export const searchWords = (text: string) => text.replace(/[^\p{L}\p{N} +-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
export const like = (words: string) => encodeURIComponent(`*${words}*`);
