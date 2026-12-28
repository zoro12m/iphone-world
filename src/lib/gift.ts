import { money } from './money';

/** How many orders fill a card. The database counts them, with the same number in `gift_rules`. */
export const PLACES = 6;

/** What the six orders have to cost together, and the gift that belongs to it. The first one always starts at 0, so a full card never brings nothing. */
export interface Gift { from: number; gift: string }
/** What the owner typed under Prices, Gift card. `smallest` is the smallest order that counts, without delivery. */
export interface GiftRules { smallest: number; gifts: Gift[] }
/**
 * One customer's card, as the database answers. `coming` are orders that are placed and not delivered yet. Until `proven`, it knows one order only, and
 * says nothing about others with the same phone number.
 */
export interface Card { card: string; number: string; proven: boolean; places: number; have: number; coming: number; spent: number; gift: string | null }

/** Reads the setting. Whatever cannot be a rule falls away. */
export function readGiftCard(value: unknown): GiftRules & { on: boolean } {
  const v = (value && typeof value === 'object' ? value : {}) as { on?: unknown; smallest?: unknown; gifts?: unknown };
  const gifts = (Array.isArray(v.gifts) ? v.gifts : [])
    .map((g) => ({ from: Number(g?.from), gift: typeof g?.gift === 'string' ? g.gift.trim() : '' }))
    .filter((g) => g.gift && g.from >= 0).sort((a, b) => a.from - b.from);
  return { on: v.on === true, smallest: Math.max(0, Number(v.smallest) || 0), gifts };
}

/** What the small card says: one line to read in passing, and one below it. Both short, because on a phone WhatsApp stands next to them. */
export function cardWords(c: Card | null): { title: string; text: string } {
  if (!c || (!c.have && !c.coming)) return { title: 'Your gift starts here', text: 'Your first order fills a place' };
  const left = c.places - c.have, now = `${c.have} of ${c.places} places full`;
  if (left <= 0) return { title: 'Your gift is ready', text: 'Your card is full, just tell us' };
  if (!c.have) return { title: 'Your place is on its way', text: 'It fills once you have your order' };
  if (left === 1) return { title: 'One more order to your gift', text: c.coming ? 'It is on its way already' : now };
  return { title: `${left} more orders to your gift`, text: c.coming ? `${c.have} of ${c.places} full, ${c.coming === 1 ? 'one' : c.coming} on the way` : now };
}

/** What a place on the card shows. */
export const placesOf = (c: Card | null): ('full' | 'coming' | 'next' | 'open')[] =>
  Array.from({ length: c?.places ?? PLACES }, (_, i) => {
    const have = c?.have ?? 0, coming = c?.coming ?? 0;
    return i < have ? 'full' : i < have + coming ? 'coming' : i === have + coming ? 'next' : 'open';
  });

/** When each gift is due, in words. */
export const giftSteps = ({ gifts }: GiftRules) => gifts.map((g) => ({ when: g.from > 0 ? `If they cost ${money(g.from)} or more together` : gifts.length > 1 ? 'Any six orders' : '', gift: g.gift }));
