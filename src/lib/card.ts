import { icons, type IconName } from '~/config/icons';
import { conditionLabel, isAvailable, isPreOwned } from './catalog';
import { fitsList } from './fit';
import { kindOf, onSale } from './kind';
import { money, priceLabel } from './money';
import { small, srcset } from './photos';
import { otherSpecs, proofValue } from './proof';
import type { Product } from './types';

/**
 * The card of a product and its photo, as text. The shop shows all of its products on one page, and with some hundred of them parts of Astro took five
 * times as long as the free plan of Cloudflare gives one page. Everything that somebody typed goes through `safe`.
 */
const signs: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const safe = (text: string) => (/[&<>"']/.test(text) ? text.replace(/[&<>"']/g, (c) => signs[c]) : text);
const icon = (name: IconName, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
const drawn = { plus: icon('plus', 22), check: icon('check', 22), fits: icon('check', 15) };
const waiting = { phone: 'shop', audio: 'audio', power: 'port', case: 'back', other: 'bag' } as const;

interface Shown { index?: number; sizes?: string; eager?: boolean }
/** A product's photo. Without one: a quiet tile that says so, never a drawing of the product. */
export function photoHtml(p: Pick<Product, 'name_en' | 'images'>, { index = 0, sizes = '(max-width: 760px) 46vw, 300px', eager = false }: Shown = {}): string {
  const image = p.images[index];
  if (!image) return `<span class="no-photo">${icon(waiting[kindOf(p.name_en)], 34)}<span>Photo coming soon</span></span>`;
  const set = srcset(image.url);
  return `<img class="photo" src="${safe(image.url)}"${set ? ` srcset="${safe(set)}"` : ''} sizes="${sizes}" width="1000" height="1000" alt="${safe([p.name_en, image.color].filter(Boolean).join(', '))}" loading="${eager ? 'eager' : 'lazy'}" fetchpriority="${eager ? 'high' : 'auto'}" decoding="async">`;
}

/** `twin`: the same product can be on the page twice, and only one of the two may move over to its own page. */
export interface Card { eager?: boolean; level?: 'h2' | 'h3'; twin?: boolean }
export function cardHtml(p: Product, { eager, level = 'h3', twin }: Card = {}): string {
  const fits = fitsList(p), sale = onSale(p), owned = isPreOwned(p), there = isAvailable(p);
  const battery = owned && proofValue(p, 'Battery health');
  const about = p.storage_options.length > 1 ? `${p.storage_options[0]} to ${p.storage_options.at(-1)}`
    : owned || p.storage_options.length ? [owned && conditionLabel(p.condition), p.storage_options[0], battery ? `battery ${battery}` : p.colors[0]?.name].filter(Boolean).join(', ') : (otherSpecs(p)[0]?.value ?? p.description_en);
  // One line at most, and only when it says something: a pre-owned phone is always the only one of its kind.
  const [kind, note] = !there ? ['out', 'Sold out'] : p.preorder ? ['soon', p.arrives ? `Expected ${p.arrives}` : 'Order before it arrives'] : sale ? ['less', `Save ${money(Number(p.compare_at_price) - Number(p.price))}`] : !owned && p.stock <= 2 ? ['few', p.stock === 1 ? 'Last one' : 'Two left'] : ['', ''];
  // The colours somebody can have today. All of them when it is sold out or not here yet.
  const dots = there && !p.preorder ? p.colors.filter((c) => p.pieces.some((x) => x.color === c.name && x.stock > 0)) : p.colors;
  // One size and one colour at most: nothing to choose, so it can go straight into the bag. Without a price it is a question first.
  const direct = there && !p.price_on_request && p.storage_options.length <= 1 && p.colors.length <= 1;
  const line = direct && { slug: p.slug, name: p.name_en, price: Number(p.storage_options[0] ? (p.storage_prices[p.storage_options[0]] ?? p.price) : p.price), priceOnRequest: false, image: p.images[0] ? small(p.images[0].url) : null, storage: p.storage_options[0] ?? null, color: p.colors[0]?.name ?? null, hex: p.colors[0]?.hex ?? null, qty: 1 };
  return `<article class="p-card${there ? '' : ' gone'}"><div class="pic"${twin ? '' : ` data-photo-of="${safe(p.slug)}"`}>${photoHtml(p, { eager })}${fits?.startsWith('|') ? `<p class="fits" data-made-for="${safe(fits)}" hidden>${drawn.fits}<span></span></p>` : ''}</div>`
    + `<${level} class="name"><a href="/shop/${safe(p.slug)}">${safe(p.name_en)}</a></${level}><p class="about">${safe(about ?? '')}</p>`
    + (p.colors.length > 1 ? `<p class="dots"><span class="sr">${dots.length === 1 ? '1 colour' : `${dots.length} colours`}</span>${dots.map((c) => `<i style="background:${safe(c.hex)}" title="${safe(c.name)}"></i>`).join('')}</p>` : '')
    + `<div class="pay"><div><p class="price num"><strong>${priceLabel(p)}</strong>${sale ? `<s><span class="sr">Before: </span>${money(Number(p.compare_at_price))}</s>` : ''}</p><p class="note${kind && ` ${kind}`}">${safe(note)}</p></div>`
    + (line ? `<button class="quick" type="button" data-add="${safe(JSON.stringify(line))}">${drawn.plus}${drawn.check}<span class="sr">Add to bag</span></button>` : '') + '</div></article>';
}
