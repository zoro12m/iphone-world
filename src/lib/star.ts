import { choicesOf, choiceQuery, type Choice } from './choice';
import { money, priceLabel } from './money';
import type { Product } from './types';

/** A picture of one model in one colour. */
interface Picture { model: string; color: string; file: string }
/** Pictures large and clean enough for the top of the shop page, each with the model and the colour it shows. More models go here. */
export const large = [{ model: 'iPhone 16 Pro', color: 'Natural titanium', file: 'top-iphone-16-pro' }] as const satisfies Picture[];
/** The iPhone in the first picture of the home page. */
export const opening = { model: 'iPhone 15 Pro', color: 'Black titanium', file: 'stage-buy' } as const satisfies Picture;

export interface Star { name: string; price: string; href: string; file: string }

/** What is in the picture, new, in this colour, and only when it can be bought today. So a picture never promises something that is not there. */
function shownBy(p: Product, picture: Picture): Choice | null {
  if (picture.model.toLowerCase() !== p.name_en.trim().toLowerCase() || p.condition !== 'new' || p.preorder || p.price_on_request) return null;
  return choicesOf(p).filter((c) => c.color.toLowerCase() === picture.color.toLowerCase() && c.left > 0 && c.price !== null).sort((a, b) => a.price! - b.price!)[0] ?? null;
}

/** The iPhone at the top of the shop page: a new one that can be bought today, in the colour of the picture. What the shop marked as featured comes first. */
export function starOf(products: Product[]): Star | null {
  const found = products.flatMap((p) => {
    for (const picture of large) { const there = shownBy(p, picture); if (there) return [{ p, picture, there }]; }
    return [];
  }).sort((a, b) => Number(b.p.featured) - Number(a.p.featured));
  if (!found.length) return null;
  const { p, picture, there } = found[0];
  return { name: p.name_en, price: priceLabel(p), href: `/shop/${p.slug}?${choiceQuery(there)}`, file: picture.file };
}

/** The point on the first picture of the home page: the name and the price of exactly that phone in that colour, or nothing. */
export function pointOf(products: Product[]): Star | null {
  for (const p of products) {
    const there = shownBy(p, opening);
    if (there) return { name: p.name_en, price: money(there.price!), href: `/shop/${p.slug}?${choiceQuery(there)}`, file: opening.file };
  }
  return null;
}
