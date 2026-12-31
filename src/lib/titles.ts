import { place } from '~/config/shop';
import { conditionLabel, isAvailable } from './catalog';
import { priceLabel } from './money';
import type { Product } from './types';

/** What a search engine shows of a page: where the shop is, and what is on that page only. Two pages never say the same. */
const near = `${place.city}, ${place.country}`;
const parts: Record<string, [title: string, what: string]> = {
  all: ['iPhones and accessories', 'New and pre-owned iPhones, AirPods, chargers and cases'],
  new: ['New iPhones', 'New iPhones, with the price of every size and what is in the shop today'],
  'pre-owned': ['Pre-owned iPhones', 'Pre-owned iPhones, each with its battery, its marks and its own price'],
  audio: ['AirPods and audio', 'AirPods, headphones and speakers for your iPhone'],
  power: ['Chargers and cables', 'Chargers, cables and power banks that fit your iPhone'],
  case: ['Cases and protection', 'Cases and screen protectors for your iPhone model'],
  accessories: ['iPhone accessories', 'Cases, chargers, cables and AirPods that fit your iPhone'],
  deals: ['On sale', 'What costs less than before'],
};
export const partTitles = (slug: string, name: string) => {
  const [title, what] = parts[slug] ?? [name, `${name} with prices, and what is in the shop today`];
  return { title: `${title} in ${near}`, description: `${what}. At iPhone World in ${near}. Pay cash when you get it.` };
};

/** What there is to say about a product when nobody has written anything: only what the database knows. */
export function aboutProduct(p: Product, named: string): string {
  const sizes = p.storage_options, colours = p.colors.map((c) => c.name);
  const facts = [
    sizes.length > 1 ? `${sizes[0]} to ${sizes.at(-1)}` : named.includes(sizes[0] ?? '\n') ? '' : sizes[0],
    colours.length > 1 ? `in ${colours.slice(0, 4).join(', ')}${colours.length > 4 ? ' and more' : ''}` : '',
    p.condition !== 'new' && !/pre-owned|refurbished/i.test(named) ? conditionLabel(p.condition).toLowerCase() : '',
  ].filter(Boolean).join(', ');
  const price = p.price_on_request ? 'Ask us for the price' : priceLabel(p);
  return `${named}${facts ? `, ${facts}` : ''}. ${price}${isAvailable(p) ? '' : ', sold out for now'}. At iPhone World in ${near}: pay cash when you get it.`;
}
