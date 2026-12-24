import type { ShopSettings } from '~/lib/shop';
import { listed, pieceName } from '~/lib/pieces';
import type { Color, Piece, RepairPrice, TradeInValue } from '~/lib/types';

interface Person { number: string; customer_name: string; phone: string; status: string; created_at: string }
export interface Order extends Person { email: string | null; city: string | null; address: string | null; notes: string | null; admin_note: string | null; subtotal: number; discount: number; promo_code: string | null; total: number; zone_id: number | null; delivery_fee: number; payment_method: string; order_items: { name: string; quantity: number; storage: string | null; color: string | null; unit_price: number }[] }
export interface Booking extends Person { model: string; services: string[]; details: string | null; preferred_date: string | null; preferred_time: string | null; estimate: number | null; quote: number | null }
export interface Trade extends Person { model: string; storage: string; condition: string; battery: string | null; estimate_low: number | null; estimate_high: number | null; offer: number | null }
export type { Person };
export interface Message { id: number; name: string; phone: string; body: string; read: boolean; created_at: string }
export interface DeskProduct {
  id: number; slug: string; name_en: string; description_en: string; brand: string; category_id: number | null; price: number; compare_at_price: number | null; cost_price: number | null;
  /** All pieces together, also those the shop does not offer because their colour or size is not on the list. */
  stock: number; pieces: Piece[]; low_stock_threshold: number; active: boolean; featured: boolean; best_seller: boolean; preorder: boolean; price_on_request: boolean; condition: 'new' | 'used' | 'refurbished';
  storage_options: string[]; storage_prices: Record<string, number>; colors: Color[]; images: { url: string; color: string | null; model?: string | null }[];
  specs: { label: string; value: string }[]; compatible_models: string[];
  /** What customers see first: the shop's own photo, or a licensed one of the same model. */
  photo: string | null;
}
export interface DeskCategory { id: number; slug: string; name_en: string; sort_order: number; active: boolean }
export interface DeskZone { id: number; name_en: string; fee: number; eta_en: string; active: boolean }
export interface Promo { id: number; code: string; type: 'percent' | 'fixed'; value: number; min_subtotal: number; max_uses: number | null; used_count: number; expires_at: string | null; active: boolean }
export interface Member { id: number; email: string; name: string; role: 'owner' | 'staff'; active: boolean; last_login_at: string | null }
export interface Alert { id: number; product_id: number; phone: string; storage: string | null; color: string | null; created_at: string }
export interface DeskData {
  staff: { id: number; name: string; role: string };
  orders: Order[]; repairs: Booking[]; tradeIns: Trade[]; messages: Message[]; products: DeskProduct[]; categories: DeskCategory[]; alerts: Alert[];
  repairPrices: RepairPrice[]; tradeInValues: TradeInValue[]; zones: DeskZone[]; promos: Promo[]; settings: ShopSettings; team: Member[];
}
export interface Movement { id: number; product_id: number | null; product_name: string; storage: string | null; color: string | null; change: number; stock_after: number; reason: string; unit_price: number | null; note: string | null; ref: string | null; by_name: string | null; created_at: string }
interface Total { sales: number; deals: number; profit: number; online: number; shop: number; repairs: number }
export interface Sales { totals: { now: Total; before: Total }; days: { day: string; sales: number; deals: number }[]; top: { name: string; quantity: number; sales: number }[] }
export interface Customer { name: string; phone: string; city: string | null; orders: number; repairs: number; trades: number; spent: number; last: string }

/** Sends a change and loads the desk again, so the screen always shows what the database has. */
export type Save = (change: Record<string, unknown>) => Promise<void>;
export type Area = 'Dashboard' | 'Orders' | 'Repairs' | 'Trade-ins' | 'Messages' | 'Stock' | 'Products' | 'Prices' | 'Customers' | 'Settings';
/** Opens a part of the desk, with a word for what to show there first. */
export type Go = (area: Area, show?: string) => void;
export interface Part { data: DeskData; save: Save }

/** Statuses that wait for the shop to do something first, and statuses that need nothing more. */
export const fresh = new Set(['pending', 'booked', 'requested']);
export const closed = new Set(['delivered', 'collected', 'completed', 'cancelled', 'declined']);
/** Two iPhone 13 Pro in the list, one new and one pre-owned, need a different name. */
export const nameOf = (p: DeskProduct) => (p.condition === 'new' ? p.name_en : `${p.name_en}, ${p.condition === 'used' ? 'pre-owned' : 'refurbished'}`);
export const runsLow = (p: DeskProduct) => p.active && !p.preorder && p.stock <= p.low_stock_threshold;
/** A piece whose size or colour is not on the product's list: either nobody said which one it is, or it was taken off. */
export function looseName(p: DeskProduct, x: Piece) {
  const open = [p.storage_options.length > 0 && !x.storage && 'size', p.colors.length > 0 && !x.color && 'colour'].filter(Boolean).join(' and ');
  return [pieceName(x), open ? `${open} not known yet` : 'not in the shop'].filter(Boolean).join(', ');
}
/** Whether the size and colour somebody waits for can be sold again. */
export const isBack = (products: DeskProduct[], a: Alert) => {
  const p = products.find((x) => x.id === a.product_id);
  return Boolean(p && listed(p).some((x) => x.stock > 0 && (!a.storage || x.storage === a.storage) && (!a.color || x.color === a.color)));
};
