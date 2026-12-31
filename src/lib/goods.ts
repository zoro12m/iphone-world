import { lookOf } from './card';
import { isGone } from './catalog';
import { choicesOf, shorten } from './choice';
import { groupOf, groups, ownCategories } from './kind';
import { type Good, type Item, itemsOf } from './shelf';
import type { Product } from './types';

interface Goods { items: Item[]; parts: { slug: string; name: string }[]; data: string }
/** Every address of the shop shows the same goods, so they are counted once for each reading of the database. */
const made = new WeakMap<Product[], Goods>();

/** What the page of the shop knows about all products: for itself, and as the text its script reads. */
export function goodsOf(every: Product[]): Goods {
  const before = made.get(every);
  if (before) return before;
  const products = every.filter((p) => !isGone(p)), own = groups.map((g): { slug: string; name: string } => g);
  const parts = [{ slug: 'all', name: 'All' }, ...[...own, ...ownCategories(products)].map(({ slug, name }) => ({ slug, name })), { slug: 'accessories', name: 'Accessories' }, { slug: 'deals', name: 'On sale' }];
  const names = Object.fromEntries(parts.map((p) => [p.slug, p.name]));
  const goods = products.map((p): Good => {
    const photos = p.images.length > 1 && p.images.filter((x) => x.color).map((x): [string, string] => [x.color!, x.url]);
    const look = lookOf(p);
    return { ...look, part: groupOf(p), brand: p.brand || undefined, also: (!look.fits && p.compatible_models.join(' ')) || undefined, choices: shorten(choicesOf(p)), photos: photos && photos.length ? Object.fromEntries(photos) : undefined };
  });
  // The text stands inside the page, where a "<" could end it.
  const goodsAndNames = { items: itemsOf(goods, names), parts, data: JSON.stringify({ goods, names }).replaceAll('<', '\\u003c') };
  made.set(every, goodsAndNames);
  return goodsAndNames;
}
