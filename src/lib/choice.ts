import { colourFamily } from './colour';
import type { Product } from './types';

/**
 * One size in one colour, the way the shop page compares it. The size, the colour, the price and the stock somebody asks for
 * always have to be true of the same one: a phone from $799 whose 512GB costs $999 is not a 512GB phone under $850.
 */
export interface Choice {
  storage: string;
  color: string;
  family: string;
  /** `null` when the price is only given on request. */
  price: number | null;
  /** How many there are, up to 3. More than that is nobody's business. */
  left: number;
}
export interface Wish {
  sizes: string[];
  families: string[];
  /** Infinity for any price. */
  max: number;
  /** The least it costs. Not there, or 0: from any price. */
  min?: number;
  inStock: boolean;
}
export const anything: Wish = { sizes: [], families: [], max: Number.POSITIVE_INFINITY, inStock: false };

type Sold = Pick<Product, 'pieces' | 'preorder' | 'price' | 'price_on_request' | 'storage_prices' | 'colors'>;

export const choicesOf = (p: Sold): Choice[] =>
  p.pieces.map(({ storage, color, stock }) => ({
    storage, color, family: colourFamily(color, p.colors.find((c) => c.name === color)?.hex),
    price: p.price_on_request ? null : Number(p.storage_prices[storage] ?? p.price), left: p.preorder ? 3 : Math.min(3, stock),
  }));

/** The same in short, because the page carries it for every product. */
export type Short = [storage: string, color: string, family: string, price: number | null, left: number];
export const shorten = (choices: Choice[]) => choices.map((c): Short => [c.storage, c.color, c.family, c.price, c.left]);
export const lengthen = (list: Short[]) => list.map(([storage, color, family, price, left]): Choice => ({ storage, color, family, price, left }));
export const pack = (choices: Choice[]) => JSON.stringify(shorten(choices));
export const unpack = (text: string) => lengthen(JSON.parse(text) as Short[]);

export interface Match {
  /** The cheapest one that is everything they asked for. Its size and colour go into the link. */
  best: Choice;
  /** Others that match cost more. */
  varies: boolean;
  sizes: string[];
  left: number;
}

const meets = (c: Choice, wish: Wish) => (!wish.sizes.length || wish.sizes.includes(c.storage)) && (!wish.families.length || wish.families.includes(c.family))
  && (wish.max === Number.POSITIVE_INFINITY || (c.price !== null && c.price <= wish.max)) && (!wish.min || (c.price !== null && c.price >= wish.min));
/** Whether there is anything for this wish. Asked for every box of the filters and every product, so it stops at the first one. */
export const matches = (choices: Choice[], wish: Wish) => choices.some((c) => meets(c, wish) && (!wish.inStock || c.left > 0));

/** What a product has for this wish, or nothing. One that is there today counts before one that is sold out. */
export function match(choices: Choice[], wish: Wish): Match | null {
  const right = choices.filter((c) => meets(c, wish));
  const now = right.filter((c) => c.left > 0);
  const from = now.length || wish.inStock ? now : right;
  if (!from.length) return null;
  const best = from.reduce((a, b) => ((b.price ?? Number.POSITIVE_INFINITY) < (a.price ?? Number.POSITIVE_INFINITY) ? b : a));
  return { best, varies: from.some((c) => c.price !== best.price), sizes: [...new Set(from.map((c) => c.storage).filter(Boolean))], left: from.reduce((n, c) => n + c.left, 0) };
}

/** The address of a product with this size and colour already chosen. */
export const choiceQuery = (c: Pick<Choice, 'storage' | 'color'>) =>
  new URLSearchParams({ ...(c.storage && { storage: c.storage }), ...(c.color && { colour: c.color }) }).toString();

/** Made for this iPhone. `fit` is what `fitsList` gives a product. */
export const madeFor = (fit: string | null | undefined, phone: string) => Boolean(phone) && Boolean(fit?.includes(`|${phone.toLowerCase()}|`));
/** What belongs in the list of somebody with this iPhone. Phones do not "fit" a phone: they are only there when somebody asks for them by name. */
export const suits = (fit: string | null | undefined, { phone, show }: { phone: string; show: string }) => !phone || (fit ? fit === '*' || madeFor(fit, phone) : show !== 'all');
