import { conditionLabel, isAvailable, isPreOwned } from './catalog';
import { fitsList } from './fit';
import { kindOf, onSale } from './kind';
import { type Card, drawCard, type Look, photoTag, type Shown } from './look';
import { money, priceLabel } from './money';
import { listed } from './pieces';
import { otherSpecs, proofValue, shotName } from './proof';
import type { Product } from './types';

/**
 * The card of a product and its photo, as text: src/lib/look.ts draws them. Parts of Astro took five times as long as the free plan of Cloudflare
 * gives one page, when there were some hundred of them.
 */
export { held, safe } from './look';
export type { Card } from './look';

const waiting = { phone: 'shop', audio: 'audio', power: 'port', case: 'back', other: 'bag' } as const;

export function photoHtml(p: Pick<Product, 'name_en' | 'images'>, { index = 0, ...how }: Shown & { index?: number } = {}): string {
  const image = p.images[index];
  return photoTag({ name: p.name_en, photo: image?.url, tint: [image?.color, shotName(image?.shows)?.toLowerCase()].filter(Boolean).join(', ') || undefined, sign: waiting[kindOf(p.name_en)] }, how);
}

/** What the card of a product says. Whatever is not there is left out, because the page of the shop carries this for every product. */
export function lookOf(p: Product): Look {
  const fits = fitsList(p), sale = onSale(p), owned = isPreOwned(p), there = isAvailable(p), image = p.images[0], many = p.colors.length > 1;
  const battery = owned && proofValue(p, 'Battery health');
  const about = p.storage_options.length > 1 ? `${p.storage_options[0]} to ${p.storage_options.at(-1)}`
    : owned || p.storage_options.length ? [owned && conditionLabel(p.condition), p.storage_options[0], battery ? `battery ${battery}` : p.colors[0]?.name].filter(Boolean).join(', ') : (otherSpecs(p)[0]?.value ?? p.description_en);
  // One line at most, and only when it says something: a pre-owned phone is always the only one of its kind.
  const note: Look['note'] = !there ? (p.coming ? ['soon', p.arrives ? `Expected ${p.arrives}` : 'Coming soon'] : ['out', 'Sold out']) : p.preorder ? ['soon', p.arrives ? `Expected ${p.arrives}` : 'Order before it arrives'] : sale ? ['less', `Save ${money(Number(p.compare_at_price) - Number(p.price))}`] : !owned && p.stock <= 2 ? ['few', p.stock === 1 ? 'Last one' : 'Two left'] : undefined;
  // The colours somebody can have today. All of them when it is sold out or not here yet.
  const dots = there && !p.preorder ? p.colors.filter((c) => p.pieces.some((x) => x.color === c.name && x.stock > 0)) : p.colors;
  // One size and one colour at most: nothing to choose, so it can go straight into the bag. Without a price it is a question first.
  const direct = there && !p.price_on_request && p.storage_options.length <= 1 && !many, size = p.storage_options[0];
  return {
    slug: p.slug, name: p.name_en, photo: image?.url, tint: image?.color ?? undefined, sign: image ? undefined : waiting[kindOf(p.name_en)],
    gone: !there || undefined, coming: (!there && p.coming) || undefined, preorder: p.preorder || undefined, owned: owned || undefined, fits: fits ?? undefined,
    hues: p.colors.length ? dots.slice(0, 5).map((c) => [c.name, c.hex]) : undefined, tones: dots.length || undefined, many: many || undefined,
    // Two lines are all a card shows of it.
    about: (about && about.length > 200 ? `${about.slice(0, 200)}\u2026` : about) || undefined, price: priceLabel(p), was: sale ? Number(p.compare_at_price) : undefined, note,
    bag: direct ? [Number(size ? (p.storage_prices[size] ?? p.price) : p.price), size ?? null, p.colors[0]?.name ?? null, p.colors[0]?.hex ?? null, p.preorder ? null : listed(p)[0].stock] : undefined,
  };
}

export const cardHtml = (p: Product, how: Card = {}): string => drawCard(lookOf(p), how);
