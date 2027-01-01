import { place } from '~/config/shop';
import { conditionLabel, onSale } from './kind';
import { money, priceLabel } from './money';
import { listed } from './pieces';
import { proofOf } from './proof';
import type { Product } from './types';

type Posted = Pick<Product, 'name_en' | 'condition' | 'price' | 'price_on_request' | 'storage_options' | 'storage_prices' | 'colors' | 'pieces' | 'specs' | 'preorder' | 'compare_at_price'>;
const some = (list: string[], most: number) => (list.length > most ? `${list.slice(0, most).join(', ')} and more` : list.join(', '));

/** What a picture of a product says under its photo: the sizes and colours that are there now. What is sold out is not promised to anybody. */
export function postLines(p: Posted) {
  const there = p.preorder ? [] : listed({ colors: p.colors, storage_options: p.storage_options, pieces: p.pieces }).filter((x) => x.stock > 0);
  const now = <K extends 'storage' | 'color'>(key: K, all: string[]) => (there.length ? all.filter((v) => there.some((x) => x[key] === v)) : all);
  const sizes = now('storage', p.storage_options), colours = now('color', p.colors.map((c) => c.name));
  const used = p.condition !== 'new';
  return { name: p.name_en, state: used ? conditionLabel(p.condition) : p.preorder ? 'Pre-order' : 'New', range: [some(sizes, 3), some(colours, 3)].filter(Boolean).join(', '), price: priceLabel(p), was: onSale(p) && priceLabel(p) === money(Number(p.price)) ? money(Number(p.compare_at_price)) : '', gone: !p.preorder && !there.length };
}

/** The words that go with the picture: only what is written down about the product, and how to get it. */
export function postText(p: Posted, link: string, priced: boolean, exact: boolean): string {
  const { name, state, range, price, was } = postLines(p);
  const about = [
    `${name}${state === 'New' ? '' : `, ${state.toLowerCase()}`}`, range,
    ...(p.condition === 'new' ? [] : proofOf(p).filter((f) => f.label !== 'Checked on').map((f) => `${f.label}: ${f.value}`)),
    priced && `${price}${was && ` instead of ${was}`}`, !exact && `The photo shows the same model${p.condition === 'new' ? '' : ', not this exact one'}.`,
  ];
  return `${about.filter(Boolean).join('\n')}\n\n${place.city}, ${place.country}. Pay cash when you get it.\n${link}`;
}
