import type { BagLine } from '~/lib/types';

/** The shopping bag. Lives in this browser only; prices are always checked again on the server. */
const KEY = 'iw-bag';
const listeners = new Set<() => void>();

function read(): BagLine[] {
  try {
    const lines = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(lines) ? lines.filter((l) => l && typeof l.slug === 'string' && l.qty > 0) : [];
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

/**
 * Puts something in the bag, and never more than the `most` there are. `once` is for "Buy now": somebody who goes back for another look and
 * taps it again wants this one, not a second one.
 */
export function addToBag(line: BagLine, { most = 10, once = false } = {}) {
  const key = lineKey(line);
  const existing = lines.find((l) => lineKey(l) === key);
  save(existing ? lines.map((l) => (lineKey(l) === key ? { ...l, price: line.price, qty: Math.min(most, once ? Math.max(l.qty, line.qty) : l.qty + line.qty) } : l)) : [...lines, line]);
}

export const setQty = (key: string, qty: number) =>
  save(qty < 1 ? lines.filter((l) => lineKey(l) !== key) : lines.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(10, qty) } : l)));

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
