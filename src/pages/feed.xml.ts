import type { APIContext } from 'astro';
import { safe } from '~/lib/card';
import { getCatalog, isGone, pageCache } from '~/lib/catalog';
import { choiceQuery } from '~/lib/choice';
import { aboutProduct } from '~/lib/titles';

/**
 * Every product in the form that Google Merchant Center and the catalogue of Facebook, Instagram and WhatsApp Business read. Nothing in it that the shop
 * page does not show as well. A price that is only given on request has no place there, and a barcode never leaves the desk.
 */
export async function GET({ url, site, cache }: APIContext) {
  cache.set(pageCache);
  const { products, isSample } = await getCatalog(), base = site ?? url.origin;
  const tag = (name: string, value: string | number | null | undefined) => (value === null || value === undefined || value === '' ? '' : `<g:${name}>${safe(String(value))}</g:${name}>`);
  const usd = (n: number) => `${n.toFixed(2)} USD`;
  const lines = isSample ? [] : products.filter((p) => !isGone(p) && !p.price_on_request && p.images.length).flatMap((p) => p.pieces.map((x) => {
    const price = Number(p.storage_prices[x.storage] ?? p.price), before = Number(p.compare_at_price ?? 0), many = p.pieces.length > 1;
    const query = choiceQuery({ storage: p.storage_options.length > 1 ? x.storage : '', color: p.colors.length > 1 ? x.color : '' });
    const photo = p.images.find((i) => i.color === x.color) ?? p.images[0];
    return `<item>${[
      tag('id', [p.slug, x.storage, x.color].filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)), tag('title', [p.name_en, x.storage, x.color].filter(Boolean).join(', ').slice(0, 150)),
      tag('description', (p.description_en || aboutProduct(p, p.name_en)).slice(0, 4900)), tag('link', new URL(`/shop/${p.slug}${query && `?${query}`}`, base).href), tag('image_link', new URL(photo.wall ?? photo.url, base).href),
      tag('availability', p.preorder ? 'preorder' : x.stock > 0 ? 'in_stock' : 'out_of_stock'), tag('price', usd(before > price ? before : price)), before > price ? tag('sale_price', usd(price)) : '',
      tag('condition', p.condition), tag('brand', p.brand), tag('color', x.color), tag('size', x.storage), many ? tag('item_group_id', p.slug.slice(0, 50)) : '', tag('identifier_exists', 'no'),
    ].join('')}</item>`;
  }));
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>iPhone World</title><link>${safe(new URL('/', base).href)}</link><description>Every product of the shop</description>\n${lines.join('\n')}\n</channel></rss>\n`,
    { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } },
  );
}
