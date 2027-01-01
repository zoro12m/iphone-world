import { modelOf } from './fit';
import { isPhone } from './kind';
import { money } from './money';
import type { Piece } from './types';

/** What somebody looks for: a pre-owned iPhone up to some price, or something the shop has, once it costs less. */
export interface Wanted { id: number; kind: 'used' | 'price'; phone: string; model: string; storage: string; product_id: number | null; most: number | null; created_at: string }
interface Good { id: number; slug: string; name_en: string; condition: string; active: boolean; stock: number; price: number; price_on_request: boolean; storage_options: string[]; storage_prices: Record<string, number>; pieces: Piece[] }

const priceOf = (p: Good, storage: string) => Number(p.storage_prices[storage] ?? p.price);
/** The cheapest one that is there. */
const from = (p: Good) => { const there = p.pieces.filter((x) => x.stock > 0); return there.length ? Math.min(...there.map((x) => priceOf(p, x.storage))) : Number(p.price); };

export interface Answer<P> { wish: Wanted; /** What they asked for, in words. */ about: string; /** What the shop can show them now, and what it costs. */ found: { product: P; price: number }[] }

/** Who can be told something good today comes first, then whoever waits longest. */
export function answers<P extends Good>(wishes: Wanted[], products: P[]): Answer<P>[] {
  const here = products.filter((p) => p.active && p.stock > 0 && !p.price_on_request);
  return wishes.map((wish): Answer<P> => {
    const most = wish.most === null ? null : Number(wish.most);
    if (wish.kind === 'price') {
      const p = products.find((x) => x.id === wish.product_id), product = here.find((x) => x.id === wish.product_id);
      const price = product && priceOf(product, wish.storage);
      return { wish, about: [p?.name_en ?? 'A product', wish.storage].filter(Boolean).join(', '), found: product && price !== undefined && most !== null && price < most ? [{ product, price }] : [] };
    }
    const found = here.filter((p) => p.condition !== 'new' && isPhone(p) && (!wish.model || modelOf(p.name_en) === wish.model)).map((product) => ({ product, price: from(product) })).filter(({ price }) => most === null || price <= most);
    return { wish, about: `A pre-owned ${wish.model || 'iPhone'}`, found: found.sort((a, b) => a.price - b.price) };
  }).sort((a, b) => Number(b.found.length > 0) - Number(a.found.length > 0) || a.wish.created_at.localeCompare(b.wish.created_at));
}

/** The message for them, ready to send. */
export function tellThem<P extends Good>({ wish, about, found }: Answer<P>, site: string): string {
  const links = found.slice(0, 3).map(({ product, price }) => `${product.name_en}, ${money(price)}: ${site}/shop/${product.slug}`).join('\n');
  return wish.kind === 'price' ? `Hello, this is iPhone World. The ${about} you asked about costs less now.\n${links}` : `Hello, this is iPhone World. You asked us for ${about[0].toLowerCase()}${about.slice(1)}. We have ${found.length === 1 ? 'one' : 'some'} now.\n${links}`;
}
