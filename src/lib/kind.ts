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
export type Group = (typeof groups)[number]['slug'];

export function groupOf(p: Pick<Product, 'name_en' | 'condition'>): Group {
  const kind = kindOf(p.name_en);
  return kind === 'phone' ? (p.condition === 'new' ? 'new' : 'pre-owned') : kind;
}

export const onSale = (p: Pick<Product, 'compare_at_price' | 'price' | 'price_on_request'>) =>
  !p.price_on_request && p.compare_at_price !== null && Number(p.compare_at_price) > Number(p.price);
