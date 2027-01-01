import type { BagLine } from '~/lib/types';
import { countOnce } from './count';

/** The shopping bag. Lives in this browser only; prices are always checked again on the server. */
const KEY = 'iw-bag';
const listeners = new Set<() => void>();
/** One order takes ten of a kind at most. */
export const LIMIT = 10;

/** The most that can be in the bag of one thing: never more than there are. */
export const mostOf = (l: Pick<BagLine, 'most'>) => Math.max(1, Math.min(LIMIT, l.most ?? LIMIT));
const held = (l: BagLine): BagLine => (l.qty > mostOf(l) ? { ...l, qty: mostOf(l) } : l);

function read(): BagLine[] {
  try {
    const lines = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(lines) ? lines.filter((l) => l && typeof l.slug === 'string' && l.qty > 0).map(held) : [];
  } catch {
    return [];
  }
}

let lines: BagLine[] = read();

function save(next: BagLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Private browsing with storage switched off: the bag still works until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export const lineKey = (l: Pick<BagLine, 'slug' | 'storage' | 'color'>) => [l.slug, l.storage, l.color].join('|');
export const bagLines = () => lines;
export const bagCount = () => lines.reduce((n, l) => n + l.qty, 0);
/** How many of exactly this one are in the bag. */
export const inBag = (l: Pick<BagLine, 'slug' | 'storage' | 'color'>) => lines.find((x) => lineKey(x) === lineKey(l))?.qty ?? 0;
/** Everything there is of it lies in the bag already. */
export const allInBag = (l: Pick<BagLine, 'slug' | 'storage' | 'color' | 'most'>) => inBag(l) >= mostOf(l);

/**
 * Puts something in the bag, and never more than there are (`most` of the line). `once` is for "Buy now": somebody who goes back for another
 * look and taps it again wants this one, not a second one.
 */
export function addToBag(line: BagLine, { once = false } = {}) {
  const key = lineKey(line);
  const existing = lines.find((l) => lineKey(l) === key);
  countOnce('put', line.slug);
  save(existing ? lines.map((l) => (lineKey(l) === key ? held({ ...l, price: line.price, most: line.most, qty: once ? Math.max(l.qty, line.qty) : l.qty + line.qty }) : l)) : [...lines, held(line)]);
}

export const setQty = (key: string, qty: number) =>
  save(qty < 1 ? lines.filter((l) => lineKey(l) !== key) : lines.map((l) => (lineKey(l) === key ? held({ ...l, qty }) : l)));

/**
 * What the shop answered: how many there are of each. Whatever is more than that is taken out again, and the lines it happened to come back,
 * so the page can say so. Something that is sold out stays as it is: only the customer takes it out.
 */
export function heed(left: (line: BagLine) => number | null | undefined): BagLine[] {
  const next = lines.map((l) => { const most = left(l); return most && most !== l.most ? held({ ...l, most }) : l; });
  const less = next.filter((l, i) => l.qty < lines[i].qty);
  if (next.some((l, i) => l !== lines[i])) save(next);
  return less;
}

export const clearBag = () => save([]);

export function onBag(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

if (typeof window !== 'undefined') {
  // Keep two open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      lines = read();
      listeners.forEach((fn) => fn());
    }
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      lines = read();
      listeners.forEach((fn) => fn());
    }
  });
}
