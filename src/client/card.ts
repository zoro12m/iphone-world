import type { Card } from '~/lib/gift';
import { send, SendError } from './send';

/**
 * The gift card of whoever uses this browser. It belongs to a phone number, but the number is not kept here: only the id of one of their orders,
 * which nobody can guess, and what the card looked like last. An order placed in this browser connects it by itself.
 */
const KEY = 'iw-card';
const FRESH_FOR = 5 * 60_000;
/** `by` is the order this browser asked with last. */
type Kept = Card & { at: number; by: string };
const listeners = new Set<() => void>();

function read(): Kept | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Kept | null;
    return c && typeof c.card === 'string' && Number.isInteger(c.have) && Number.isInteger(c.places) ? c : null;
  } catch {
    return null;
  }
}

let kept: Kept | null = null;
let loaded = false;
export function myCard(): Kept | null {
  if (!loaded) { kept = read(); loaded = true; }
  return kept;
}

function keep(next: Card | null, by = kept?.by ?? '') {
  loaded = true;
  kept = next && { ...next, at: Date.now(), by };
  try {
    if (kept) localStorage.setItem(KEY, JSON.stringify(kept));
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing with storage switched off: remembered until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export function onCard(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
export const forgetCard = () => keep(null);

/**
 * Connects this browser with the card of a phone number. The reference shows that the number is theirs, as in tracking. The card it knew already goes
 * along: when both are of the same number, the places that were full stay in sight.
 */
export async function linkCard(number: string, phone: string): Promise<Card> {
  const card = await send<Card>('card', { number, phone, card: myCard()?.card });
  keep(card, number.trim().toUpperCase());
  return card;
}

/** Looks again when the last look is some minutes old. Without an answer the card stays as it was. */
export async function renewCard() {
  const card = myCard();
  if (!card || (kept && Date.now() - kept.at < FRESH_FOR)) return;
  try {
    keep(await send<Card>(`card?${new URLSearchParams({ id: card.card })}`));
  } catch (error) {
    // The shop deleted that order, so nothing is known about this browser any more.
    if (error instanceof SendError && error.code === 'no_card') forgetCard();
  }
}
