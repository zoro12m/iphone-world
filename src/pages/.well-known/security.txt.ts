import type { APIContext } from 'astro';

/** Where somebody writes who found a hole in the site. Asked for by a standard (RFC 9116). The date moves along by itself, half a year ahead. */
export const GET = ({ url, site }: APIContext) => {
  const base = site ?? url.origin, until = new Date(Date.now() + 182 * 86_400_000);
  until.setUTCHours(0, 0, 0, 0);
  return new Response(`Contact: ${new URL('/contact', base)}\nExpires: ${until.toISOString()}\nPreferred-Languages: en, ar\nCanonical: ${new URL('/.well-known/security.txt', base)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
};
