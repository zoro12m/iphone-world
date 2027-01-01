import { shopDay } from './day';
import { isAvailable, isGone, isPhone, onSale } from './kind';
import { isCut } from './photo-size';
import type { Product } from './types';

/**
 * What stands where on the home page. The owner chooses it in the desk under Website. Where nobody chose anything, or fewer products than there is room for, the shop
 * chooses by itself. The desk works it out with the same lines as the page, so what it shows is what customers see.
 */
export interface Slide {
  /** The product it is about. Below zero: the owner made this one without a product, with a picture and words of their own. */
  id: number;
  /** Only for one of their own: the product its button opens. 0: none yet, so the button asks the shop. */
  to: number;
  /** A photo of its own for the large banner. Without one it is the first photo of the product. */
  url: string;
  /** The wall behind that photo was taken away, so the item stands on the ground of the banner. */
  free: boolean;
  /** How many stand behind each other. 0 leaves it to the photo. */
  row: 0 | 1 | 3;
  /** The small word over the name, the name, and the line under it. Without them it says "New arrivals", the name of the product, and its colour and size. */
  word: string; title: string; text: string;
  /** The first and the last day it stands there, as 2026-12-31. Empty: from now on, and until somebody takes it out. */
  from: string; until: string;
}
/** The parts of the home page below the first screen and the names of the brands, in the order of the shop. The owner can change the order and hide one. */
export const homeParts = [
  { key: 'banner', name: 'New arrivals' }, { key: 'ways', name: 'What do you need?' }, { key: 'deals', name: 'Pay less today' }, { key: 'today', name: 'In the shop today' },
  { key: 'phones', name: 'Choose your next iPhone' }, { key: 'repair', name: 'Repairs' }, { key: 'answers', name: 'Questions people ask' }, { key: 'reviews', name: 'Reviews' },
] as const;
export type HomePart = (typeof homeParts)[number]['key'];
export interface Home { banner: Slide[]; deals: number[]; today: number[]; phones: number[]; parts: { key: HomePart; on: boolean }[] }
export type Row = 'deals' | 'today' | 'phones';

/** So many turn by themselves before people stop looking. */
export const MOST_SLIDES = 6;
/** How many the shop puts in the banner by itself. */
const SLIDES = 3;
/** How many places each row has. */
export const places: Record<Row, number> = { deals: 3, today: 4, phones: 4 };
export const WORD = 24, TITLE = 40, LINE = 60;

export const slideOf = (id: number): Slide => ({ id, to: 0, url: '', free: false, row: 0, word: '', title: '', text: '', from: '', until: '' });
/** One the owner made without a product. It has no price: customers see that on the page of the product it opens. */
export const isOwn = (s: Pick<Slide, 'id'>) => s.id < 0;
/** What one of their own still needs before it shows. */
export const stillNeeds = (s: Pick<Slide, 'url' | 'title'>): 'picture' | 'name' | null => (!s.url ? 'picture' : !s.title.trim() ? 'name' : null);
/** Whether a slide has its days today. */
export const hasItsDay = (s: Pick<Slide, 'from' | 'until'>, today: string) => (!s.from || s.from <= today) && (!s.until || today <= s.until);

/** Every part once: first what was saved, and a part that is newer than that at the place it has in the list above. */
export function readParts(saved: unknown): Home['parts'] {
  const list = (Array.isArray(saved) ? saved : []).flatMap((x): Home['parts'] => { const known = homeParts.find((p) => p.key === (x as { key?: unknown } | null)?.key); return known ? [{ key: known.key, on: (x as { on?: unknown }).on !== false }] : []; });
  const parts = list.filter((x, i) => list.findIndex((y) => y.key === x.key) === i);
  homeParts.forEach(({ key }, i) => { if (!parts.some((p) => p.key === key)) parts.splice(Math.min(i, parts.length), 0, { key, on: true }); });
  return parts;
}

const whole = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x > 0;
/** What the settings hold may be from an older version. Only what makes sense counts, and nothing counts twice. */
export function readHome(saved: (key: string) => unknown): Home {
  const list = (key: string) => { const v = saved(key); return Array.isArray(v) ? v as unknown[] : []; };
  const text = (x: unknown, most: number) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ').slice(0, most) : '');
  const row = (key: string, most: number) => [...new Set(list(key).filter(whole))].slice(0, most);
  const seen = new Set<number>(), date = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');
  return {
    parts: readParts(saved('homeParts')),
    banner: list('homeBanner').flatMap((s): Slide[] => {
      const { id, to, url, free, row: stand, word, title, text: line, from, until } = (s ?? {}) as Record<string, unknown>;
      if (!(whole(id) || (whole(-(id as number)))) || seen.has(id as number)) return [];
      seen.add(id as number);
      return [{ id: id as number, to: (id as number) < 0 && whole(to) ? to : 0, url: typeof url === 'string' ? url : '', free: free === true, row: stand === 1 || stand === 3 ? stand : 0, word: text(word, WORD), title: text(title, TITLE), text: text(line, LINE), from: date(from), until: date(until) }];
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

export interface Arranged<P> { /** `product` is what the button opens. Only one the owner made by hand may have none. */ banner: { product: P | null; slide: Slide }[]; deals: P[]; today: P[]; phones: P[] }
/** `all` is what the shop offers, in the order of the shop. */
export function arrange<P extends Good>(all: P[], home: Home, today = shopDay()): Arranged<P> {
  const goods = all.filter((p) => !isGone(p)), byId = new Map(goods.map((p) => [p.id, p]));
  const chosen = (row: Row) => home[row].flatMap((id) => { const p = byId.get(id); return p && belongs[row](p) ? [p] : []; });
  // Something that has a place of its own does not also fill an empty one, so no product is on the page twice by itself.
  const picked = { deals: chosen('deals'), today: chosen('today'), phones: chosen('phones') };
  const shown = new Set<P>([...picked.deals, ...picked.today, ...picked.phones]);
  const own = home.banner.flatMap((slide): Arranged<P>['banner'] => {
    if (!hasItsDay(slide, today)) return [];
    if (isOwn(slide)) return stillNeeds(slide) ? [] : [{ product: byId.get(slide.to) ?? null, slide }];
    const product = byId.get(slide.id);
    return product && canStand(product, slide) ? [{ product, slide }] : [];
  });
  const banner: Arranged<P>['banner'] = own.length ? own : goods.filter((p) => isPhone(p) && p.condition === 'new' && p.images.length && !shown.has(p)).map((p, i) => ({ p, i }))
    .sort((a, b) => Number(isAvailable(b.p)) - Number(isAvailable(a.p)) || Number(isCut(b.p.images[0].url)) - Number(isCut(a.p.images[0].url)) || rank(b.p) - rank(a.p) || a.i - b.i)
    .slice(0, SLIDES).map(({ p }) => ({ product: p, slide: slideOf(p.id) }));
  banner.forEach(({ product }) => product && shown.add(product));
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
