import { anything, match, type Choice } from './choice';
import { colourFamilies } from './colour';
import { isAvailable, kindOf } from './kind';
import { money } from './money';

/** One product, as the guide compares it. */
export interface Option {
  slug: string;
  name: string;
  image: string | null;
  need: Need;
  /** See `fitsList` in src/lib/fit.ts. Nothing for a phone. */
  fit: string | null;
  used: boolean;
  battery: string;
  best: boolean;
  choices: Choice[];
}
export const needs = [
  { slug: 'case', name: 'Keep it safe', what: 'Cases and screen protection', photo: 'tile-cases' },
  { slug: 'power', name: 'Charge it', what: 'Chargers, cables and adapters', photo: 'tile-power' },
  { slug: 'audio', name: 'Listen with it', what: 'AirPods, headphones and speakers', photo: 'tile-audio' },
  { slug: 'phone', name: 'Replace it', what: 'New and pre-owned iPhones', photo: 'tile-new' },
] as const;
export type Need = (typeof needs)[number]['slug'];
/** What the guide can offer: it is here, it has a price, and it is for one of the four. */
export const canHelp = (p: { name_en: string; stock: number; preorder: boolean; price_on_request: boolean }) => isAvailable(p) && !p.preorder && !p.price_on_request && needs.some((n) => n.slug === kindOf(p.name_en));

export interface Answers {
  /** The iPhone it is for. Empty when there is none yet. */
  model: string;
  need: Need;
  /** The most they want to pay. That amount itself is still fine. Infinity for no limit. */
  budget: number;
}
export interface Pick { option: Option; choice: Choice & { price: number }; reasons: string[] }
export interface Advice {
  picks: Pick[];
  /** When nothing fits the budget: the lowest one that would do. */
  from: number | null;
}

/** "Silicone case, blue" and "Silicone case red" are the same idea, so only one of them takes a place. */
const idea = (o: Option) => o.name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !colourFamilies.some((f) => f.words.test(w))).join(' ') + (o.used ? ' used' : '');

/**
 * Up to three different products for three answers. First the rules: it fits this iPhone, it is here today and it costs no
 * more than they said. Only then the order. `models` has the newest iPhone first.
 */
export function advise(options: Option[], { model, need, budget }: Answers, models: string[]): Advice {
  const made = (o: Option) => Boolean(model) && Boolean(o.fit?.includes(`|${model.toLowerCase()}|`));
  const suits = options.filter((o) => o.need === need && (need === 'phone' || o.fit === '*' || made(o)));
  const priced = suits.flatMap((option) => {
    const m = match(option.choices, { ...anything, inStock: true });
    return m && m.best.price !== null ? [{ option, low: m.best.price }] : [];
  });
  const found = suits.flatMap((option) => {
    const m = match(option.choices, { ...anything, inStock: true, max: budget });
    return m && m.best.price !== null ? [{ option, choice: m.best as Pick['choice'], left: m.left }] : [];
  });
  if (!found.length) return { picks: [], from: priced.length ? Math.min(...priced.map((p) => p.low)) : null };

  const age = (o: Option) => { const i = models.findIndex((m) => o.name.toLowerCase().startsWith(m.toLowerCase())); return i < 0 ? models.length : i; };
  const mine = models.indexOf(model);
  type Found = (typeof found)[number];
  const byRank = (a: Found, b: Found) => need === 'phone'
    ? age(a.option) - age(b.option) || Number(a.option.used) - Number(b.option.used) || a.choice.price - b.choice.price
    : Number(made(b.option)) - Number(made(a.option)) || Number(b.option.best) - Number(a.option.best) || a.choice.price - b.choice.price;

  // One of each idea: the best of it.
  const ranked = [...found].sort(byRank).filter((f, i, list) => list.findIndex((x) => idea(x.option) === idea(f.option)) === i);
  const lowest = Math.min(...ranked.map((f) => f.choice.price)), highest = Math.max(...ranked.map((f) => f.choice.price));
  const chosen = [ranked[0]];
  // Next to the best match: the one that costs least, then the next best one.
  const cheapest = ranked.find((f) => f.choice.price === lowest)!;
  if (!chosen.includes(cheapest)) chosen.push(cheapest);
  for (const f of ranked) if (chosen.length < 3 && !chosen.includes(f)) chosen.push(f);

  return {
    from: null,
    picks: chosen.map(({ option: o, choice, left }): Pick => {
      const others = ranked.length > 1 && lowest !== highest;
      const reasons = [
        need !== 'phone' ? (made(o) ? `Made for the ${model}` : 'Fits every iPhone') : mine < 0 ? '' : age(o) < mine ? `Newer than your ${model}` : age(o) === mine ? `The same iPhone as yours` : `Older than your ${model}`,
        need === 'phone' ? (o.used ? `Pre-owned${o.battery ? `, battery at ${o.battery}` : '. Ask us for the battery reading'}` : 'New, never used') : '',
        others && choice.price === lowest ? 'The lowest price that fits' : others && choice.price === highest && budget < Number.POSITIVE_INFINITY ? `The closest to your ${money(budget)}` : '',
        o.best ? 'Bought most often here' : '',
        left === 1 ? 'The last one' : '',
      ];
      return { option: o, choice, reasons: reasons.filter(Boolean).slice(0, 3) };
    }),
  };
}
