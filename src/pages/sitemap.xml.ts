import type { APIContext } from 'astro';
import { getCatalog, pageCache } from '~/lib/catalog';

/** Pages worth finding in a search engine: the public ones and every product. */
export async function GET({ url, site, cache }: APIContext) {
  cache.set(pageCache);
  const { products, isSample } = await getCatalog();
  const paths = ['/', '/shop', '/sale', '/choose', '/repair', '/trade-in', '/track', '/contact', '/privacy', ...(isSample ? [] : products.map((p) => `/shop/${p.slug}`))];
  const base = site ?? url.origin;
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${new URL(p, base).href.replace(/&/g, '&amp;')}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } },
  );
}
