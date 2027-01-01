import { lookOf } from './card';
import { isGone } from './catalog';
import { choicesOf, shorten } from './choice';
import { modelOf } from './fit';
import { groupOf, groups, isPhone, ownCategories } from './kind';
import { plugsOf, wattsOf } from './power';
import { proofValue } from './proof';
import { type Good, type Item, itemsOf } from './shelf';
import type { Product } from './types';
import { below } from './words';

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
  // What went out of the door most often, at the counter and here. Only the place of each leaves the server, never a number.
  const best = new Map(products.filter((p) => (p.sold_count ?? 0) > 0).sort((a, b) => b.sold_count! - a.sold_count!).map((p, i) => [p.id, i + 1]));
  const goods = products.map((p): Good => {
    const photos = p.images.length > 1 && p.images.filter((x) => x.color).map((x): [string, string] => [x.color!, x.url]);
    const look = lookOf(p);
    return { ...look, part: groupOf(p), brand: p.brand || undefined, also: (!look.fits && p.compatible_models.join(' ')) || undefined, choices: shorten(choicesOf(p)), photos: photos && photos.length ? Object.fromEntries(photos) : undefined,
      id: p.id, model: (isPhone(p) && modelOf(p.name_en)) || undefined, battery: (look.owned && Number(/\d{2,3}/.exec(proofValue(p, 'Battery health'))?.[0])) || undefined, sells: best.get(p.id),
      plugs: plugsOf(p).length ? plugsOf(p) : undefined, watts: wattsOf(p) || undefined, more: below(p.description_en, [p.name_en, p.brand, names[groupOf(p)], ...p.colors.map((c) => c.name), ...p.storage_options].join(' ')) || undefined };
  });
  // The text stands inside the page, where a "<" could end it.
  const goodsAndNames = { items: itemsOf(goods, names), parts, data: JSON.stringify({ goods, names }).replaceAll('<', '\\u003c') };
  made.set(every, goodsAndNames);
  return goodsAndNames;
}
