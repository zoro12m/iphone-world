import type { Product } from './types';

/** What a product is, read from its name, so it works with any category names in the database. */
export type Kind = 'phone' | 'audio' | 'power' | 'case' | 'other';

export function kindOf(name: string): Kind {
  const n = name.toLowerCase();
  if (/case|cover|protector|tempered|glass|strap|holder/.test(n)) return 'case';
  if (/charg|cable|adapter|plug|power ?bank|battery pack|magsafe/.test(n)) return 'power';
  if (/airpods|earbud|earphone|headphone|speaker|buds/.test(n)) return 'audio';
  if (/iphone/.test(n)) return 'phone';
  return 'other';
}

export const isPhone = (p: Pick<Product, 'name_en'>) => kindOf(p.name_en) === 'phone';

/** The groups a customer can browse. Empty ones are never shown. */
export const groups = [
  { slug: 'new', name: 'New iPhones', tile: 'tile-new' },
  { slug: 'pre-owned', name: 'Pre-owned iPhones', tile: 'tile-owned' },
  { slug: 'audio', name: 'AirPods and audio', tile: 'tile-audio' },
  { slug: 'power', name: 'Chargers and cables', tile: 'tile-power' },
  { slug: 'case', name: 'Cases and protection', tile: 'tile-cases' },
  { slug: 'other', name: 'More', tile: null },
] as const;
/** Addresses of the shop page that already mean something else. */
const taken = new Set<string>([...groups.map((g) => g.slug), 'all', 'accessories', 'deals']);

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

export const isAccessory = (p: Grouped) => ['audio', 'power', 'case', 'other'].includes(groupOf(p));

/** The categories that are a part of the shop of their own, in the order staff gave them. */
export function ownCategories(products: Product[]): { slug: string; name: string }[] {
  const found = new Map<string, { slug: string; name: string; order: number }>();
  for (const p of products) if (p.category && !taken.has(p.category.slug) && groupOf(p) === p.category.slug) found.set(p.category.slug, { slug: p.category.slug, name: p.category.name_en, order: p.category.sort_order });
  return [...found.values()].sort((a, b) => a.order - b.order);
}

export const onSale = (p: Pick<Product, 'compare_at_price' | 'price' | 'price_on_request'>) =>
  !p.price_on_request && p.compare_at_price !== null && Number(p.compare_at_price) > Number(p.price);
