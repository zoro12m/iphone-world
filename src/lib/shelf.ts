import { type Choice, anything, choiceQuery, lengthen, madeFor, match, type Match, matches, type Short, suits, type Wish } from './choice';
import type { Look } from './look';
import { money } from './money';
import { goes, phoneIn, plain, stands, understand, wordsIn } from './words';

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
  /** Its number: the shop gives a higher one to everything that comes in later. */
  id: number;
  /** Which iPhone it is, when it is one. */
  model?: string;
  /** What is left of its battery, when staff wrote it down. */
  battery?: number;
  /** Its place among what sells best: 1 is the best. How many were sold stays with the shop. */
  sells?: number;
  /** The ends of a cable or a charger, and the most it gives in watts. */
  plugs?: string[];
  watts?: number;
  /** Words that stand only in its description. */
  more?: string;
}
export interface Item {
  look: Look; choices: Choice[]; photos?: Record<string, string>; parts: string[]; fit?: string; order: number; id: number; brand: string; model: string; battery: number; sells: number; plugs: string[]; watts: number; more: string;
  /** Everything people may search it by, and its name alone, the way `plain` writes them. Made when somebody searches, and not before. */
  readonly text: string;
  readonly name: string;
}

/** `names`: what the parts of the shop are called, because people search for those words too. */
export const itemsOf = (goods: Good[], names: Record<string, string>): Item[] => goods.map(({ part, brand, also, choices: short, photos, id, model = '', battery = 0, sells = 9999, plugs = [], watts = 0, more = '', ...look }, order) => {
  const choices = lengthen(short);
  let text: string | undefined, name: string | undefined;
  return {
    look, choices, photos, order, fit: look.fits, id, brand: brand ?? '', model, battery, sells, plugs, watts, more: ` ${more} `,
    parts: ['all', part, ...(look.fits ? ['accessories'] : []), ...(look.was ? ['deals'] : [])],
    get text() { return (text ??= ` ${plain([look.name, brand, names[part], look.owned ? 'used' : '', look.was ? 'sale' : '', ...new Set(choices.flatMap((c) => [c.color, c.storage])), look.fits?.startsWith('|') ? look.fits.replaceAll('|', ' ') : also].join(' '))} `); },
    get name() { return (name ??= ` ${plain(look.name)} `); },
  };
});

export interface Asked extends Wish {
  words: string[]; show: string; phone: string;
  brands?: string[];
  /** Only new, or only pre-owned. */
  state?: '' | 'new' | 'owned';
  model?: string;
  /** At least so much battery, in percent. Only what staff wrote down counts. */
  battery?: number;
  plugs?: string[];
  /** At least so many watts. */
  watts?: number;
}
/** Every word of the shop once, for one reading of its goods. */
const known = new WeakMap<Item[], Set<string>>();
/** What somebody typed, as this shop understands it: src/lib/words.ts. */
export function askedIn(items: Item[], text: string) {
  if (!text.trim()) return understand('');
  if (!known.has(items)) known.set(items, wordsIn(items.map((x) => x.text)));
  return understand(text, known.get(items));
}
export const wordsOf = (text: string) => understand(text).words;

const said = (x: Item, words: string[], below?: Set<string>) => {
  const mine = x.fit ? phoneIn(words) : null;
  return (mine ? mine.rest : words).every((w) => stands(w)(x.text) || (below?.has(w) && stands(w)(x.more))) && (!mine || goes(x.fit!, x.name, mine.phone));
};
/** What a thing is stands in its name. AirPods "in their case" are no answer to "case", also when there is no case at all. */
const KINDS = /^(iphone|phone|case|cover|charger|cable|adapter|protector|glass|new|used|sale)s?$/;
/** The words that stand nowhere but in a description. A phone that "comes with a cable" is no answer to "cable", so a description is read only for these. */
const buried = new WeakMap<Item[], Map<string, boolean>>();
function below(items: Item[], words: string[]) {
  const before = buried.get(items) ?? new Map<string, boolean>();
  buried.set(items, before);
  for (const w of words) if (!before.has(w)) before.set(w, !KINDS.test(w) && !items.some((x) => stands(w)(x.text)) && items.some((x) => stands(w)(x.more)));
  return new Set(words.filter((w) => before.get(w)));
}
export const looks = (x: Item, a: Pick<Asked, 'show' | 'words'>, rare?: Set<string>) => x.parts.includes(a.show) && said(x, a.words, rare);
/** Whether anything in the whole shop has these words, whatever else is chosen. */
export const has = (items: Item[], words: string[]) => { const rare = below(items, words); return items.some((x) => said(x, words, rare)); };
/** How well a name answers the words: an iPhone 16 before a case for it, and before an iPhone 16 Pro Max. */
const answers = (x: Item, words: string[]) => (x.fit?.includes(`|${phoneIn(words)?.phone}|`) ? 4 : 0) + words.reduce((n, w) => n + (stands(w)(x.name) ? 3 : 0), 0) + (x.name.startsWith(` ${words.join(' ')} `) ? 3 : 0) - x.name.length / 100;
/** The same is true of every piece of it, so these are asked of the product. */
const kind = (x: Item, a: Asked) => (!a.brands?.length || a.brands.includes(x.brand)) && (!a.state || (a.state === 'owned') === Boolean(x.look.owned)) && (!a.model || x.model === a.model) && (!a.battery || x.battery >= a.battery)
  && (!a.plugs?.length || a.plugs.some((p) => x.plugs.includes(p))) && (!a.watts || x.watts >= a.watts);
/** What is right apart from size, colour, price and stock. */
export const near = (items: Item[], a: Asked) => { const rare = below(items, a.words); return items.filter((x) => looks(x, a, rare) && kind(x, a) && suits(x.fit, a)); };
export const total = (items: Item[], a: Asked) => near(items, a).filter((x) => matches(x.choices, a)).length;

export interface Found { x: Item; m: Match; /** Their words name a size or a colour of it: "iphone 15 pro 512 black". */ named: boolean }
/** The sizes and colours their words mean, or all of them. Words of the name itself say nothing about a size. */
function meantBy(x: Item, words: string[]): Choice[] {
  if (!words.length || x.choices.length < 2) return x.choices;
  const texts = x.choices.map((c) => ` ${plain(`${c.color} ${c.storage}`)} `), said = words.filter((w) => !stands(w)(x.name) && texts.some(stands(w)));
  const right = said.length ? x.choices.filter((_, i) => said.every((w) => stands(w)(texts[i]))) : [];
  return right.length ? right : x.choices;
}
const byName = new Intl.Collator('en', { numeric: true });

/** What is here comes first, then what is still to come, and what is sold out last. */
const lies = ({ x, m }: Found) => (m.left > 0 ? 2 : x.look.coming ? 1 : 0);
/** Where the part begins that is sold out, or -1. */
export const soldFrom = (found: Found[]) => found.findIndex((f) => lies(f) === 0);

/** Size, colour, price and stock are tested on the same one: see src/lib/choice.ts. What is sold out comes last, however cheap it is. */
export function find(items: Item[], a: Asked, sort: string): Found[] {
  const by = ({ low: 1, high: -1 } as Record<string, number>)[sort];
  const right = !sort && a.words.length > 0;
  const less = ({ x, m }: Found) => (x.look.was && m.best.price !== null ? Math.max(0, x.look.was - m.best.price) : 0);
  const other = (p: Found, q: Found) => (sort === 'saving' ? less(q) - less(p) : sort === 'name' ? byName.compare(p.x.look.name, q.x.look.name) : sort === 'new' ? q.x.id - p.x.id : sort === 'battery' ? q.x.battery - p.x.battery : sort === 'best' ? p.x.sells - q.x.sells : 0);
  // A price nobody gave has no place between the others, so it comes last.
  const cost = (m: Match) => m.best.price ?? Number.POSITIVE_INFINITY * by;
  return near(items, a).flatMap((x) => { const own = meantBy(x, a.words), m = match(own, a) ?? match(x.choices, a); return m ? [{ x, m, named: own.length < x.choices.length && own.includes(m.best) }] : []; })
    .sort((p, q) => lies(q) - lies(p)
      || (by && cost(p.m) !== cost(q.m) ? by * (cost(p.m) - cost(q.m)) : 0) || other(p, q) || (right ? answers(q.x, a.words) - answers(p.x, a.words) : 0) || (sort ? 0 : Number(madeFor(q.x.fit, a.phone)) - Number(madeFor(p.x.fit, a.phone))) || p.x.order - q.x.order);
}

/** The card says what the match costs, and its link opens that one. */
export function dress({ x, m, named }: Found, a: Asked): Look {
  const { look } = x, price = m.best.price;
  // The phone in the picture has the colour they asked for, when there is a photo of it.
  const own = (a.families.length > 0 || named) && x.photos?.[m.best.color], shown: Look = own ? { ...look, photo: own, tint: m.best.color } : look;
  if (x.choices.length < 2 || (!named && !a.sizes.length && !a.families.length && a.max === anything.max && !a.min)) return shown;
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
