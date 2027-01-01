import { icons, type IconName } from '~/config/icons';
import { money } from './money';
import { isCut, small, srcset } from './photo-size';

/**
 * How a card is drawn, as text, from the few things it says about a product. The server draws the first cards of the shop and the browser the ones
 * after them, with this one function, so they can never look different. Nothing here may need the whole catalogue: it goes to every visitor.
 * Everything that somebody typed goes through `safe`.
 */
export interface Look {
  slug: string;
  name: string;
  /** The size and the colour somebody asked for, behind the address of the product. */
  ask?: string;
  photo?: string;
  /** The colour in the photo. */
  tint?: string;
  /** Without a photo: the sign of its kind. */
  sign?: IconName;
  gone?: boolean;
  /** There is none because it is still to come. */
  coming?: boolean;
  preorder?: boolean;
  owned?: boolean;
  /** What `fitsList` says about an accessory. */
  fits?: string;
  /** The first five colours, and how many there are. With one colour there is nothing to choose. */
  hues?: [name: string, hex: string][];
  tones?: number;
  many?: boolean;
  about?: string;
  price: string;
  /** The price before. `dear`: what somebody asked for costs as much as before, so it does not show. */
  was?: number;
  dear?: boolean;
  note?: [kind: string, text: string];
  /** What goes straight into the bag, when there is nothing to choose: price, size, colour, its code, and how many there are. */
  bag?: [price: number, storage: string | null, color: string | null, hex: string | null, most: number | null];
}

const signs: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const safe = (text: string) => (/[&<>"']/.test(text) ? text.replace(/[&<>"']/g, (c) => signs[c]) : text);
export const icon = (name: IconName, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
const drawn = { check: icon('check', 20), fits: icon('check', 15) };

/** A name breaks where somebody would pause: "iPhone 17" and "Pro Max" stay together, so no line starts with "17" or "Max". */
export const held = (name: string) => name.replace(/\b(iPhone|iPad|Watch|Series|AirPods) (?=\d|Pro\b)/g, '$1\u00a0').replace(/ (Max|Mini|Plus)\b/gi, '\u00a0$1');

export interface Shown { sizes?: string; eager?: boolean }
/** A photo of a product. Without one: a quiet tile that says so, never a drawing of the product. */
export function photoTag(p: Pick<Look, 'name' | 'photo' | 'tint' | 'sign'>, { sizes = '(max-width: 760px) 46vw, 300px', eager = false }: Shown = {}): string {
  if (!p.photo) return `<span class="no-photo">${icon(p.sign ?? 'bag', 34)}<span>Photo coming soon</span></span>`;
  const set = srcset(p.photo);
  return `<img class="photo" src="${safe(p.photo)}"${set ? ` srcset="${safe(set)}"` : ''} sizes="${sizes}" width="1000" height="1000" alt="${safe([p.name, p.tint].filter(Boolean).join(', '))}" loading="${eager ? 'eager' : 'lazy'}" fetchpriority="${eager ? 'high' : 'auto'}" decoding="async">`;
}

export const wayOf = (x: Pick<Look, 'slug' | 'ask'>) => `/shop/${x.slug}${x.ask ? `?${x.ask}` : ''}`;
export const noteClass = (x: Pick<Look, 'note'>) => `note${x.note?.[0] ? ` ${x.note[0]}` : ''}`;

/** `twin`: the same product can be on the page twice, and only one of the two may move over to its own page. */
export interface Card { eager?: boolean; level?: 'h2' | 'h3'; twin?: boolean }
export function drawCard(x: Look, { eager, level = 'h3', twin }: Card = {}): string {
  const way = safe(wayOf(x)), name = safe(x.name), many = x.tones ?? 0;
  const line = x.bag && { slug: x.slug, name: x.name, price: x.bag[0], priceOnRequest: false, image: x.photo ? small(x.photo) : null, storage: x.bag[1], color: x.bag[2], hex: x.bag[3], qty: 1, most: x.bag[4] ?? undefined };
  const button = line
    ? `<button class="btn small wide put" type="button" data-add="${safe(JSON.stringify(line))}">${drawn.check}<span>Add to bag</span><span class="sr">: ${name}</span></button>`
    : `<a class="btn small wide line" href="${way}">${!x.gone ? (x.preorder ? 'Order it now' : 'Choose') : x.owned ? 'Have a look' : 'Notify me'}<span class="sr">: ${name}</span></a>`;
  // Four rows of the list itself (photo, name, price, button), so they are as high as the highest one next to them.
  return `<article class="p-card${x.gone && !x.coming ? ' gone' : ''}"><div class="shot${x.photo && isCut(x.photo) ? '' : ' full'}"${twin ? '' : ` data-photo-of="${safe(x.slug)}"`}>${photoTag(x, { eager })}${x.fits?.startsWith('|') ? `<p class="fits" data-made-for="${safe(x.fits)}" hidden>${drawn.fits}<span></span></p>` : ''}</div>`
    + `<div class="text"><${level} class="name"><a href="${way}">${safe(held(x.name))}</a></${level}><div class="kept${x.many ? ' many' : ''}">`
    + (x.hues ? `<span class="hues"${x.many ? '' : ' aria-hidden="true"'}>${x.many ? `<span class="sr">${many === 1 ? '1 colour' : `${many} colours`}</span>` : ''}${x.hues.map(([n, hex]) => `<i style="background:${safe(hex)}" title="${safe(n)}"></i>`).join('')}${many > 5 ? `<small aria-hidden="true">+${many - 5}</small>` : ''}</span>` : '')
    + `<p class="about">${safe(x.about ?? '')}</p></div></div>`
    + `<div class="foot"><p class="price num"><strong>${x.price}</strong>${x.was ? `<s${x.dear ? ' hidden' : ''}><span class="sr">Before: </span>${money(x.was)}</s>` : ''}</p><p class="${noteClass(x)}">${safe(x.note?.[1] ?? '')}</p></div>`
    + `<div class="act">${button}</div></article>`;
}
