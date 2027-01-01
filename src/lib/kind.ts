import type { Product } from './types';

/** What a product is, read from its name, so it works with any category names in the database. */
export type Kind = 'phone' | 'audio' | 'power' | 'case' | 'other';

/** A page asks this many times for the same names, so the answers are remembered. */
const known = new Map<string, Kind>();
export function kindOf(name: string): Kind {
  const before = known.get(name);
  if (before) return before;
  if (known.size > 5000) known.clear();
  const kind = read(name);
  known.set(name, kind);
  return kind;
}
function read(name: string): Kind {
  // What comes along says nothing: "AirPods Pro with charging case" are AirPods.
  const n = name.toLowerCase().replace(/\s(with|\+|incl\w*)\s.*$/, '');
  if (/case|\bcover|protector|tempered|glass(?!es)|strap|holder/.test(n)) return 'case';
  if (/charg|cable|adapter|plug|power ?bank|battery pack|magsafe/.test(n)) return 'power';
  if (/airpod|earbud|earphone|headphone|headset|speaker|soundbar|homepod|buds|\bbeats\b/.test(n)) return 'audio';
  if (/iphone/.test(n)) return 'phone';
  return 'other';
}

export const conditionLabel = (condition: string) => ({ new: 'New', used: 'Pre-owned', refurbished: 'Refurbished' })[condition] ?? condition;

export const isPhone = (p: Pick<Product, 'name_en'>) => kindOf(p.name_en) === 'phone';

/** The groups a customer can browse. Empty ones are never shown. */
export const groups = [
  { slug: 'new', name: 'New iPhones', tile: 'tile-new' },
  { slug: 'pre-owned', name: 'Pre-owned iPhones', tile: 'tile-owned' },
  { slug: 'audio', name: 'AirPods and audio', tile: 'tile-audio' },
  { slug: 'power', name: 'Chargers and cables', tile: 'tile-power' },
  { slug: 'case', name: 'Cases and protection', tile: 'tile-cases' },
  { slug: 'other', name: 'Everything else', tile: null },
] as const;
/** Addresses of the shop page that already mean something else. */
const taken = new Set<string>([...groups.map((g) => g.slug), 'all', 'accessories', 'deals']);

/** A part has an address of its own: /shop/case. Only "everything" is the shop itself. A product never gets one of these names (`freeSlug` in the desk). */
export const partPath = (slug: string) => (slug === 'all' ? '/shop' : `/shop/${slug}`);
export const isTaken = (slug: string) => taken.has(slug);

type Grouped = Pick<Product, 'name_en' | 'condition' | 'category'>;

/** Which part of the shop a product is in: one of the groups above, or its own category when the name says nothing (an iPad, a watch). */
export function groupOf(p: Grouped): string {
  const kind = kindOf(p.name_en);
  if (kind === 'phone') return p.condition === 'new' ? 'new' : 'pre-owned';
  return kind === 'other' && p.category && !taken.has(p.category.slug) ? p.category.slug : kind;
}

export const groupName = (p: Grouped): string => {
  const slug = groupOf(p);
  return groups.find((g) => g.slug === slug)?.name ?? p.category!.name_en;
};

type Fit = Pick<Product, 'fits_all' | 'compatible_models'>;
/** Nobody has said which iPhones it fits. The shop never promises that it does. */
export const fitUnknown = (p: Fit) => !p.fits_all && !p.compatible_models.length;

/**
 * Something that goes with a phone. When the name says nothing, it is one as soon as staff say which iPhones it fits. Until then it is a thing of its
 * own (a Samsung, an iPad, a watch), and asking whether that fits an iPhone would make no sense.
 */
export const isAccessory = (p: Pick<Product, 'name_en'> & Fit) => { const kind = kindOf(p.name_en); return kind === 'other' ? !fitUnknown(p) : kind !== 'phone'; };

/** The categories that are a part of the shop of their own, in the order staff gave them. */
export function ownCategories(products: Product[]): { slug: string; name: string }[] {
  const found = new Map<string, { slug: string; name: string; order: number }>();
  for (const p of products) if (p.category && !taken.has(p.category.slug) && groupOf(p) === p.category.slug) found.set(p.category.slug, { slug: p.category.slug, name: p.category.name_en, order: p.category.sort_order });
  return [...found.values()].sort((a, b) => a.order - b.order);
}

export const onSale = (p: Pick<Product, 'compare_at_price' | 'price' | 'price_on_request'>) =>
  !p.price_on_request && p.compare_at_price !== null && Number(p.compare_at_price) > Number(p.price);

export const isPreOwned = (p: Pick<Product, 'condition'>) => p.condition !== 'new';
export const isAvailable = (p: Pick<Product, 'stock' | 'preorder'>) => p.preorder || p.stock > 0;
/** A pre-owned phone, tablet or watch that is sold does not come back, so nobody should wait for it. */
export const isGone = (p: Pick<Product, 'stock' | 'preorder' | 'condition' | 'name_en' | 'coming'> & Fit) => isPreOwned(p) && !isAccessory(p) && !isAvailable(p) && !p.coming;
