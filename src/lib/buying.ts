import { isPhone } from './kind';
import { listed } from './pieces';
import type { Color, Piece } from './types';

/** How fast one size in one colour sells: pieces in the last 30 and 90 days, when the last one went, and since when the shop has it. */
export interface Speed { product_id: number; storage: string; color: string; month: number; season: number; sold_at: string | null; since: string | null }
/** What the two lists below look at of a product. */
export interface Good {
  id: number; name_en: string; stock: number; pieces: (Piece & { cost?: number | null })[]; storage_options: string[]; colors: Color[]; low_stock_threshold: number;
  active: boolean; preorder: boolean; condition: string; ledger: boolean;
  /** How few are too few, for a size in a colour. */
  lows?: Low[]; coming?: boolean;
}
export interface Low { storage: string; color: string; low: number }
/** The number the owner typed for this size and colour, if any. */
export const lowOf = (p: { lows?: Low[] }, x: { storage: string; color: string }) => p.lows?.find((l) => l.storage === x.storage && l.color === x.color)?.low ?? null;
interface Wait { product_id: number; storage: string | null; color: string | null }

const DAY = 86_400_000;
/** Somebody orders when what is there would be gone within two weeks, and buys enough for a month. */
const soon = 14, enough = 30;

export interface ToBuy<P> {
  product: P; storage: string; color: string; stock: number; /** Sold in the last 30 days. */ month: number;
  /** In how many days the last one goes. Null when none was sold lately. */
  days: number | null; /** Customers who asked to hear when it is back. */ waiting: number; /** How many to buy. Null when nothing says how many. */ buy: number | null;
}

/** What to buy, the most urgent first. A pre-owned phone is one of a kind, so there is no buying it again. */
export function toBuy<P extends Good>(products: P[], speed: Speed[], waits: Wait[], now = Date.now()): ToBuy<P>[] {
  return products.filter((p) => p.active && !p.preorder && !p.coming && p.condition === 'new').flatMap((product) => {
    const pieces = listed(product).flatMap((x): ToBuy<P>[] => {
      const s = speed.find((v) => v.product_id === product.id && v.storage === x.storage && v.color === x.color);
      const waiting = waits.filter((w) => w.product_id === product.id && (!w.storage || w.storage === x.storage) && (!w.color || w.color === x.color)).length;
      const month = s?.month ?? 0;
      // Something that came in ten days ago is measured over ten days, and after one good day nobody buys for a whole month of them.
      const measured = s?.since ? Math.min(30, Math.max(7, (now - Date.parse(s.since)) / DAY)) : 30;
      const days = month ? Math.floor((x.stock * measured) / month) : null;
      const runsOut = days !== null && days <= soon, gone = x.stock === 0 && (waiting > 0 || (s?.season ?? 0) > 0), least = lowOf(product, x), few = least !== null && x.stock <= least;
      if (!runsOut && !gone && !few) return [];
      return [{ product, storage: x.storage, color: x.color, stock: x.stock, month, days, waiting, buy: Math.max(1, waiting, Math.ceil((month / measured) * enough) - x.stock, few ? least + 1 - x.stock : 0) }];
    });
    // Nothing sold lately, but the owner asked to hear when it gets down to this many.
    const low = !pieces.length && product.low_stock_threshold > 0 && product.stock <= product.low_stock_threshold;
    return low ? [{ product, storage: '', color: '', stock: product.stock, month: 0, days: null, waiting: 0, buy: null }] : pieces;
  }).sort((a, b) => Number(b.waiting > 0 && !b.stock) - Number(a.waiting > 0 && !a.stock) || (a.days ?? 999) - (b.days ?? 999) || b.month - a.month || a.product.name_en.localeCompare(b.product.name_en, 'en', { numeric: true }));
}

export interface Still<P> { product: P; /** Days since the last one was sold, or since the shop has it. */ days: number; stock: number; /** What the pieces cost. Null when nobody knows. */ money: number | null }
/** Goods that lie on the shelf for long: a pre-owned phone after 30 days, because it loses value every week, and the rest after 60. The longest first. */
export function standing<P extends Good>(products: P[], speed: Speed[], now = Date.now()): Still<P>[] {
  return products.filter((p) => p.stock > 0 && !p.preorder).flatMap((product) => {
    const mine = speed.filter((s) => s.product_id === product.id);
    const last = mine.flatMap((s) => [s.sold_at ?? '', s.since ?? '']).sort().pop();
    const days = last ? Math.floor((now - Date.parse(last)) / DAY) : 0;
    if (days < (isPhone(product) && product.condition !== 'new' ? 30 : 60)) return [];
    const there = product.pieces.filter((x) => x.stock > 0);
    return [{ product, days, stock: product.stock, money: there.some((x) => x.cost == null) ? null : there.reduce((n, x) => n + Number(x.cost) * x.stock, 0) }];
  }).sort((a, b) => b.days - a.days || (b.money ?? 0) - (a.money ?? 0));
}
