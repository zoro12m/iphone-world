import type { APIContext } from 'astro';
import { safe } from '~/lib/card';
import { getCatalog, isGone, pageCache } from '~/lib/catalog';
import { iphones, modelOf, modelPage } from '~/lib/fit';
import { goodsOf } from '~/lib/goods';
import { guides } from '~/lib/guides';
import { getShop } from '~/lib/shop';

/** Pages worth finding in a search engine: the public ones, every part of the shop, and every product with its photos and the day it changed last. */
export async function GET({ url, site, cache }: APIContext) {
  cache.set(pageCache);
  const [{ products, repairPrices, tradeInValues, isSample }, shop] = await Promise.all([getCatalog(), getShop()]);
  const { items, parts } = goodsOf(products), base = site ?? url.origin;
  const goods = isSample ? [] : products.filter((p) => !isGone(p)), last = goods.map((p) => p.updated_at ?? '').sort().at(-1);
  // The page of an iPhone counts as soon as the shop has something for exactly that one.
  const known = new Set(isSample ? [] : [...goods.map((p) => modelOf(p.name_en)), ...goods.flatMap((p) => p.compatible_models), ...repairPrices.map((r) => r.model), ...tradeInValues.map((v) => v.model)]);
  const line = (path: string, changed?: string, photos: string[] = []) =>
    `<url><loc>${safe(new URL(path, base).href)}</loc>${changed ? `<lastmod>${changed.slice(0, 10)}</lastmod>` : ''}${photos.map((x) => `<image:image><image:loc>${safe(new URL(x, base).href)}</image:loc></image:image>`).join('')}</url>`;
  const sections = parts.filter((x) => !['all', 'accessories'].includes(x.slug) && items.some((i) => i.parts.includes(x.slug)));
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[
      line('/', last), line('/shop', last), ...sections.map((x) => line(`/shop?show=${x.slug}`, last)), ...['/sale', '/choose', '/repair', '/trade-in', '/track', '/help', '/contact', '/privacy', '/guides', ...guides.map((g) => `/guides/${g.slug}`), ...(shop.about ? ['/about'] : []), ...(shop.saleTerms ? ['/terms'] : []), ...(shop.usedChecks.length ? ['/how-we-check'] : [])].map((p) => line(p)),
      ...iphones.filter((m) => known.has(m)).map((m) => line(modelPage(m), last)),
      ...goods.map((p) => line(`/shop/${p.slug}`, p.updated_at, p.images.slice(0, 10).map((i) => i.wall ?? i.url))),
    ].join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } },
  );
}
