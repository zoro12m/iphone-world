import { choicesOf, choiceQuery } from './choice';
import { priceLabel } from './money';
import type { Product } from './types';

/** Pictures large and clean enough for the top of the shop page, each with the model and the colour it shows. More models go here. */
export const large = [{ model: 'iPhone 16 Pro', color: 'Natural titanium', file: 'top-iphone-16-pro' }] as const;

export interface Star { name: string; price: string; href: string; file: string }

/**
 * The iPhone at the top of the shop page: a new one that can be bought today, in the colour of the picture. What the shop marked as featured comes first.
 * Nothing when there is no such phone, so the page never promises one that is not there.
 */
export function starOf(products: Product[]): Star | null {
  const found = products.flatMap((p) => {
    const picture = large.find((l) => l.model.toLowerCase() === p.name_en.trim().toLowerCase());
    if (!picture || p.condition !== 'new' || p.preorder || p.price_on_request) return [];
    const there = choicesOf(p).filter((c) => c.color.toLowerCase() === picture.color.toLowerCase() && c.left > 0 && c.price !== null).sort((a, b) => a.price! - b.price!)[0];
    return there ? [{ p, picture, there }] : [];
  }).sort((a, b) => Number(b.p.featured) - Number(a.p.featured));
  if (!found.length) return null;
  const { p, picture, there } = found[0];
  return { name: p.name_en, price: priceLabel(p), href: `/shop/${p.slug}?${choiceQuery(there)}`, file: picture.file };
}
