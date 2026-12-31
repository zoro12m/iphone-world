import { isAvailable, isGone, isPhone, onSale } from './kind';
import { isCut } from './photo-size';
import type { Product } from './types';

/**
 * What stands where on the home page. The owner chooses it in the desk under Website. Where nobody chose anything, or fewer products than there is room for, the shop
 * chooses by itself. The desk works it out with the same lines as the page, so what it shows is what customers see.
 */
export interface Slide {
  id: number;
  /** A photo of its own for the large banner. Without one it is the first photo of the product. */
  url: string;
  /** The wall behind that photo was taken away, so the item stands on the ground of the banner. */
  free: boolean;
  /** How many stand behind each other. 0 leaves it to the photo. */
  row: 0 | 1 | 3;
  /** The small word over the name, the name, and the line under it. Without them it says "New arrivals", the name of the product, and its colour and size. */
  word: string; title: string; text: string;
}
export interface Home { banner: Slide[]; deals: number[]; today: number[]; phones: number[] }
export type Row = 'deals' | 'today' | 'phones';

/** So many turn by themselves before people stop looking. */
export const MOST_SLIDES = 6;
/** How many the shop puts in the banner by itself. */
const SLIDES = 3;
/** How many places each row has. */
export const places: Record<Row, number> = { deals: 3, today: 4, phones: 4 };
export const WORD = 24, TITLE = 40, LINE = 60;

export const slideOf = (id: number): Slide => ({ id, url: '', free: false, row: 0, word: '', title: '', text: '' });

const whole = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x > 0;
/** What the settings hold may be from an older version. Only what makes sense counts, and nothing counts twice. */
export function readHome(saved: (key: string) => unknown): Home {
  const list = (key: string) => { const v = saved(key); return Array.isArray(v) ? v as unknown[] : []; };
  const text = (x: unknown, most: number) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ').slice(0, most) : '');
  const row = (key: string, most: number) => [...new Set(list(key).filter(whole))].slice(0, most);
  const seen = new Set<number>();
  return {
    banner: list('homeBanner').flatMap((s): Slide[] => {
      const { id, url, free, row: stand, word, title, text: line } = (s ?? {}) as Record<string, unknown>;
      if (!whole(id) || seen.has(id)) return [];
      seen.add(id);
      return [{ id, url: typeof url === 'string' ? url : '', free: free === true, row: stand === 1 || stand === 3 ? stand : 0, word: text(word, WORD), title: text(title, TITLE), text: text(line, LINE) }];
    }).slice(0, MOST_SLIDES),
    deals: row('homeDeals', places.deals), today: row('homeToday', places.today), phones: row('homePhones', places.phones),
  };
}

/** What the page has to know about a product to give it a place. */
export type Good = Pick<Product, 'id' | 'name_en' | 'price' | 'compare_at_price' | 'price_on_request' | 'stock' | 'preorder' | 'condition' | 'featured' | 'best_seller' | 'fits_all' | 'compatible_models'> & { images: { url: string }[] };

/** What each row says about its products has to be true of them, whoever chose them. */
export const belongs: Record<Row, (p: Good) => boolean> = {
  deals: (p) => onSale(p) && isAvailable(p),
  today: (p) => !isPhone(p) && isAvailable(p),
  phones: isPhone,
};

const saved = (p: Good) => (onSale(p) ? 1 - Number(p.price) / Number(p.compare_at_price) : 0);
const rank = (p: Good) => Number(isAvailable(p)) * 8 + Number(p.featured) * 2 + Number(p.best_seller) + saved(p);
export const best = <P extends Good>(list: P[]): P[] => [...list].sort((a, b) => rank(b) - rank(a));

/** Whether a product can be in the banner: with a photo, of its own or one chosen for it. */
export const canStand = (p: Good, slide?: Slide) => !isGone(p) && Boolean(slide?.url || p.images.length);

export interface Arranged<P> { banner: { product: P; slide: Slide }[]; deals: P[]; today: P[]; phones: P[] }
/** `all` is what the shop offers, in the order of the shop. */
export function arrange<P extends Good>(all: P[], home: Home): Arranged<P> {
  const goods = all.filter((p) => !isGone(p)), byId = new Map(goods.map((p) => [p.id, p]));
  const chosen = (row: Row) => home[row].flatMap((id) => { const p = byId.get(id); return p && belongs[row](p) ? [p] : []; });
  // Something that has a place of its own does not also fill an empty one, so no product is on the page twice by itself.
  const picked = { deals: chosen('deals'), today: chosen('today'), phones: chosen('phones') };
  const shown = new Set<P>([...picked.deals, ...picked.today, ...picked.phones]);
  const own = home.banner.flatMap((slide) => { const product = byId.get(slide.id); return product && canStand(product, slide) ? [{ product, slide }] : []; });
  const banner = own.length ? own : goods.filter((p) => isPhone(p) && p.condition === 'new' && p.images.length && !shown.has(p)).map((p, i) => ({ p, i }))
    .sort((a, b) => Number(isAvailable(b.p)) - Number(isAvailable(a.p)) || Number(isCut(b.p.images[0].url)) - Number(isCut(a.p.images[0].url)) || rank(b.p) - rank(a.p) || a.i - b.i)
    .slice(0, SLIDES).map(({ p }) => ({ product: p, slide: slideOf(p.id) }));
  banner.forEach(({ product }) => shown.add(product));
  const fill = (row: Row) => {
    const more = best(goods.filter((p) => !shown.has(p) && belongs[row](p))).slice(0, places[row] - picked[row].length);
    more.forEach((p) => shown.add(p));
    return [...picked[row], ...more];
  };
  return { banner, deals: fill('deals'), today: fill('today'), phones: fill('phones') };
}

/** The line under the name in the banner, when nobody wrote another one. */
export const aboutSlide = (p: Pick<Product, 'storage_options' | 'colors'>) =>
  (p.storage_options.length > 1 ? `${p.storage_options[0]} to ${p.storage_options.at(-1)}` : [p.colors.length === 1 && p.colors[0].name, p.storage_options[0]].filter(Boolean).join(', '));
