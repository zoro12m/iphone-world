import { select } from './supabase';

/** The three kinds of work staff do for customers: what to read, and which statuses mean it is finished. */
export const work = {
  orders: {
    from: 'orders',
    columns: 'number,customer_name,phone,email,city,address,notes,admin_note,subtotal,discount,promo_code,total,zone_id,delivery_fee,payment_method,status,created_at,order_items(name,quantity,storage,color,unit_price)',
    done: 'delivered,cancelled',
  },
  repairs: {
    from: 'repair_bookings',
    columns: 'number,customer_name,phone,model,services,details,preferred_date,preferred_time,estimate,quote,status,created_at',
    done: 'collected,cancelled',
  },
  tradeIns: {
    from: 'trade_in_requests',
    columns: 'number,customer_name,phone,model,storage,condition,battery,estimate_low,estimate_high,offer,status,created_at',
    done: 'completed,declined,cancelled',
  },
} as const;
export type Work = keyof typeof work;

/** Everything unfinished, however old, and the latest finished ones. An open order can never drop off the end of the list. */
export async function openAndRecent(kind: Work) {
  const { from, columns, done } = work[kind];
  const [open, finished] = await Promise.all([
    select(`${from}?select=${columns}&status=not.in.(${done})&order=created_at.desc&limit=200`),
    select(`${from}?select=${columns}&status=in.(${done})&order=created_at.desc&limit=40`),
  ]);
  return [...open, ...finished];
}

/** Text somebody typed, safe inside a filter: letters, digits, spaces and dashes in any language. */
export const searchWords = (text: string) => text.replace(/[^\p{L}\p{N} +-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
export const like = (words: string) => encodeURIComponent(`*${words}*`);
