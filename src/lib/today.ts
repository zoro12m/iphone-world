import { groupOf, isPhone, onSale } from './kind';
import type { Product } from './types';

/**
 * The one row of products on the home page. Phones and everything else in turns, so the first few already show what kind of shop this is. Of
 * everything else comes one of each kind first. `available` is what can be bought today.
 */
export function today(available: Product[], shown: ReadonlySet<Product> = new Set(), most = 8): Product[] {
  const rank = (p: Product) => Number(p.featured) * 4 + Number(onSale(p)) * 2 + Number(p.best_seller);
  const there = available.filter((p) => !shown.has(p)).sort((a, b) => rank(b) - rank(a));
  const phones = there.filter(isPhone), kinds = new Map<string, Product[]>();
  for (const p of there) if (!isPhone(p)) kinds.set(groupOf(p), [...(kinds.get(groupOf(p)) ?? []), p]);
  const other: Product[] = [];
  for (let i = 0; [...kinds.values()].some((list) => i < list.length); i++) for (const list of kinds.values()) if (list[i]) other.push(list[i]);
  const row: Product[] = [];
  // Two phones, then one other thing and one phone in turns. When one of the two runs out, the other goes on.
  for (let turn = 0; row.length < most && (phones.length || other.length); turn++) {
    const next = (turn === 1 || turn % 2 === 0 ? phones.shift() ?? other.shift() : other.shift() ?? phones.shift())!;
    row.push(next);
  }
  return row;
}
