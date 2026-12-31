import { type Choice, anything, choiceQuery, lengthen, madeFor, match, type Match, matches, type Short, suits, type Wish } from './choice';
import type { Look } from './look';
import { money } from './money';

/**
 * The list of the shop: what belongs in it for somebody who asked for something, in which order, and what each card then says. The server draws the
 * first part of the list with it, and the browser everything after that, so both always have the same answer. The page carries `Good` for every
 * product and draws a card only when somebody gets to it: with 500 products a phone was busy for a second with cards nobody had looked at yet.
 */
export interface Good extends Look {
  /** Its part of the shop. */
  part: string;
  brand?: string;
  /** iPhones it goes with, when its name does not say that it is an accessory. People still find it by them. */
  also?: string;
  choices: Short[];
  /** The photo of each colour, when there is more than one photo. */
  photos?: Record<string, string>;
}
export interface Item { look: Look; choices: Choice[]; photos?: Record<string, string>; parts: string[]; text: string; fit?: string; order: number }

/** `names`: what the parts of the shop are called, because people search for those words too. */
export const itemsOf = (goods: Good[], names: Record<string, string>): Item[] => goods.map(({ part, brand, also, choices: short, photos, ...look }, order) => {
  const choices = lengthen(short);
  return {
    look, choices, photos, order, fit: look.fits,
    parts: ['all', part, ...(look.fits ? ['accessories'] : []), ...(look.was ? ['deals'] : [])],
    text: [look.name, brand, names[part], look.owned ? 'used' : '', ...new Set(choices.flatMap((c) => [c.color, c.storage])), look.fits?.startsWith('|') ? look.fits.replaceAll('|', ' ') : also].join(' ').toLowerCase(),
  };
});

export interface Asked extends Wish { words: string[]; show: string; phone: string }
export const wordsOf = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

export const looks = (x: Item, a: Pick<Asked, 'show' | 'words'>) => x.parts.includes(a.show) && a.words.every((w) => x.text.includes(w));
/** What is right apart from size, colour, price and stock. */
export const near = (items: Item[], a: Asked) => items.filter((x) => looks(x, a) && suits(x.fit, a));
export const total = (items: Item[], a: Asked) => near(items, a).filter((x) => matches(x.choices, a)).length;

export interface Found { x: Item; m: Match }
const byName = new Intl.Collator('en', { numeric: true });

/** Size, colour, price and stock are tested on the same one: see src/lib/choice.ts. What is sold out comes last, however cheap it is. */
export function find(items: Item[], a: Asked, sort: string): Found[] {
  const by = ({ low: 1, high: -1 } as Record<string, number>)[sort];
  const less = ({ x, m }: Found) => (x.look.was && m.best.price !== null ? Math.max(0, x.look.was - m.best.price) : 0);
  const other = (p: Found, q: Found) => (sort === 'saving' ? less(q) - less(p) : sort === 'name' ? byName.compare(p.x.look.name, q.x.look.name) : 0);
  // A price nobody gave has no place between the others, so it comes last.
  const cost = (m: Match) => m.best.price ?? Number.POSITIVE_INFINITY * by;
  return near(items, a).flatMap((x) => { const m = match(x.choices, a); return m ? [{ x, m }] : []; })
    .sort((p, q) => Number(q.m.left > 0) - Number(p.m.left > 0)
      || (by && cost(p.m) !== cost(q.m) ? by * (cost(p.m) - cost(q.m)) : 0) || other(p, q) || (sort ? 0 : Number(madeFor(q.x.fit, a.phone)) - Number(madeFor(p.x.fit, a.phone))) || p.x.order - q.x.order);
}

/** The card says what the match costs, and its link opens that one. */
export function dress({ x, m }: Found, a: Asked): Look {
  const { look } = x, price = m.best.price;
  // The phone in the picture has the colour they asked for, when there is a photo of it.
  const own = a.families.length > 0 && x.photos?.[m.best.color], shown: Look = own ? { ...look, photo: own, tint: m.best.color } : look;
  if (x.choices.length < 2 || (!a.sizes.length && !a.families.length && a.max === anything.max)) return shown;
  const cheaper = price === null || (look.was ?? 0) > price;
  // A product that is gone altogether, or not here yet, says so already.
  const note: Look['note'] = look.preorder || x.choices.every((c) => c.left === 0) ? look.note
    : m.left === 0 ? ['out', 'Sold out'] : cheaper && look.was ? ['less', `Save ${money(look.was - (price ?? look.was))}`] : m.left < 3 ? ['few', m.left === 1 ? 'Last one' : 'Two left'] : undefined;
  return { ...shown, ask: choiceQuery(m.best), price: price === null ? look.price : `${m.varies ? 'From ' : ''}${money(price)}`, about: m.sizes.length ? m.sizes.join(' or ') : look.about, dear: !cheaper || undefined, note };
}

/** So many cards at first, and so many more with each "Show more". */
export const PAGE = 24;
/** When only a handful is left they come along: nobody should have to tap for two more. */
const HANDFUL = 6;
export const upTo = (asked: number, all: number) => (all - asked <= HANDFUL ? all : asked);
