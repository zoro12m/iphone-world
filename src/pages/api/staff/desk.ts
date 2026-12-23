import { z } from 'zod';
import { repairs } from '~/config/services';
import { body, endpoint, field } from '~/lib/api';
import { forgetCatalog } from '~/lib/catalog';
import { requireStaff } from '~/lib/staff';
import { insert, remove, rpc, select, update, upsert } from '~/lib/supabase';

/** Everything the staff screen shows, in one round trip. Order items are embedded, not fetched per order. */
export const GET = endpoint('LIMIT_LOOKUPS', async (ctx) => {
  const staff = await requireStaff(ctx);
  const recent = 'order=created_at.desc&limit=100';
  const [orders, repairs, tradeIns, messages, products, categories, alerts, repairPrices, tradeInValues, zones] = await Promise.all([
    select(`orders?select=number,customer_name,phone,email,city,address,notes,total,zone_id,delivery_fee,payment_method,status,created_at,order_items(name,quantity,storage,color,unit_price)&${recent}`),
    select(`repair_bookings?select=number,customer_name,phone,model,services,details,preferred_date,preferred_time,estimate,quote,status,created_at&${recent}`),
    select(`trade_in_requests?select=number,customer_name,phone,model,storage,condition,battery,estimate_low,estimate_high,offer,status,created_at&${recent}`),
    select(`messages?select=id,name,phone,body,read,created_at&${recent}`),
    select('products?select=id,slug,name_en,description_en,category_id,price,cost_price,stock,low_stock_threshold,active,featured,condition,storage_options,storage_prices,colors,images&order=sort_order,id&limit=500'),
    select('categories?select=id,slug,name_en&order=sort_order,id'),
    select('stock_alerts?select=product_id,phone,model&notified=is.false'),
    select('repair_prices?select=model,service,price,minutes&order=id'),
    select('trade_in_values?select=model,storage,value&order=id'),
    select('delivery_zones?select=id,name_en,fee,eta_en,active&order=sort_order,id'),
  ]);
  return { staff, orders, repairs, tradeIns, messages, products, categories, alerts, repairPrices, tradeInValues, zones };
});

const amount = z.number().min(0, 'Prices cannot be negative.').max(100_000);

const product = z.object({
  name_en: z.string().trim().min(2, 'Enter a product name.').max(120),
  description_en: field.text(2000),
  category_id: z.number().int().nullable(),
  price: amount,
  cost_price: amount.nullable(),
  stock: z.number().int().min(0, 'Stock cannot be negative.').max(100_000),
  active: z.boolean(),
  featured: z.boolean(),
  condition: z.enum(['new', 'used', 'refurbished']),
  storage_options: z.array(z.string().trim().min(1).max(20)).max(12),
  storage_prices: z.record(z.string(), amount),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^#[0-9a-f]{6}$/i, 'Choose a colour.') })).max(16),
  images: z.array(z.object({ url: z.string().max(500).regex(/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)[:/]|\/(?!\/))/, 'Photo addresses must start with https.'), color: z.string().nullable(), model: z.string().nullable().optional() })).max(20),
});

const change = z.discriminatedUnion('type', [
  z.object({ type: z.literal('order'), number: z.string(), status: z.string() }),
  z.object({ type: z.literal('repair'), number: z.string(), status: z.string(), amount: amount.nullable() }),
  z.object({ type: z.literal('trade_in'), number: z.string(), status: z.string(), amount: amount.nullable() }),
  z.object({ type: z.literal('message_read'), id: z.number().int() }),
  // A price of null takes the line off the list.
  z.object({ type: z.literal('repair_price'), model: z.string().trim().min(2, 'Enter the model.').max(60), service: z.enum(repairs.map((r) => r.slug)), price: amount.nullable(), minutes: z.number().int().min(1).max(10_000).nullable() }),
  z.object({ type: z.literal('trade_in_value'), model: z.string().trim().min(2, 'Enter the model.').max(60), storage: z.string().trim().min(2, 'Enter the storage.').max(20), value: amount.nullable() }),
  z.object({ type: z.literal('zone'), id: z.number().int().nullable(), name_en: z.string().trim().min(2, 'Enter the area.').max(60), fee: amount, eta_en: field.text(60), active: z.boolean() }),
  z.object({ type: z.literal('product'), id: z.number().int().nullable(), product }),
]);

const slugify = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'product';

export const POST = endpoint('LIMIT_LOOKUPS', async (ctx) => {
  const staff = await requireStaff(ctx);
  const c = await body(ctx.request, change);
  const by = staff.name || `staff ${staff.id}`;
  switch (c.type) {
    case 'order':
      await rpc('staff_set_order_status', { p_number: c.number, p_status: c.status, p_by: by });
      break;
    case 'repair':
      await rpc('staff_update_repair', { p_number: c.number, p_status: c.status, p_quote: c.amount, p_by: by });
      break;
    case 'trade_in':
      await rpc('staff_update_trade_in', { p_number: c.number, p_status: c.status, p_offer: c.amount, p_by: by });
      break;
    case 'message_read':
      await update(`messages?id=eq.${c.id}`, { read: true });
      break;
    case 'repair_price':
      if (c.price === null) await remove(`repair_prices?model=eq.${encodeURIComponent(c.model)}&service=eq.${c.service}`);
      else await upsert('repair_prices', 'model,service', { model: c.model, service: c.service, price: c.price, minutes: c.minutes });
      break;
    case 'trade_in_value':
      if (c.value === null) await remove(`trade_in_values?model=eq.${encodeURIComponent(c.model)}&storage=eq.${encodeURIComponent(c.storage)}`);
      else await upsert('trade_in_values', 'model,storage', { model: c.model, storage: c.storage, value: c.value });
      break;
    case 'zone': {
      const zone = { name_en: c.name_en, fee: c.fee, eta_en: c.eta_en, active: c.active };
      if (c.id === null) await insert('delivery_zones', zone);
      else await update(`delivery_zones?id=eq.${c.id}`, zone);
      break;
    }
    case 'product': {
      if (c.id === null) {
        const base = slugify(c.product.name_en);
        const taken = await select<{ slug: string }>(`products?select=slug&slug=like.${base}*`);
        const slug = taken.some((t) => t.slug === base) ? `${base}-${crypto.randomUUID().slice(0, 4)}` : base;
        await insert('products', { ...c.product, slug });
      } else {
        await update(`products?id=eq.${c.id}`, { ...c.product, updated_at: new Date().toISOString() });
      }
      break;
    }
  }
  forgetCatalog();
  return { ok: true };
});
