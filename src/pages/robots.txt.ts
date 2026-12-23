import type { APIContext } from 'astro';

export const GET = ({ url, site }: APIContext) =>
  new Response(`User-agent: *\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', site ?? url.origin)}\n`, { headers: { 'Content-Type': 'text/plain' } });
