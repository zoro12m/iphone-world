import type { APIContext } from 'astro';
import { defineMiddleware } from 'astro:middleware';
import { clearPages, getCatalog } from '~/lib/catalog';
import { env } from '~/lib/env';
import { oldAddress } from '~/lib/old-links';
import { getShop, saleIsOver } from '~/lib/shop';
import { isConfigured, rpc } from '~/lib/supabase';

/** Pages with prices. The first visitor after the end of a sale makes the database put the old prices back. */
const withPrices = /^\/((shop|iphone)(\/.*)?|checkout\/?)?$/;
async function endSale(ctx: APIContext) {
  // Asked for now and used by the page itself in a moment, so this check does not make it wait.
  void getCatalog().catch(() => {});
  if (!saleIsOver(await getShop())) return;
  try {
    await rpc('end_sale', {});
    await clearPages(ctx);
  } catch (error) {
    console.error(JSON.stringify({ event: 'end_sale_failed', error: String(error) }));
  }
}

/** Security headers for every page and API answer. Files in public/ get theirs from public/_headers. */
export const onRequest = defineMiddleware(async (ctx, next) => {
  const { url } = ctx;
  const now = oldAddress(url);
  if (now) return new Response(null, { status: 308, headers: { Location: now } });
  if (isConfigured() && withPrices.test(url.pathname)) await endSale(ctx);

  const response = await next();
  const headers = response.headers;
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Only the staff desk may ask for the camera, to scan barcodes. Its reader is WebAssembly. Only the bag may ask where somebody is, for the driver.
  const desk = /^\/admin\/?$/.test(url.pathname);
  headers.set('Permissions-Policy', `camera=(${desk ? 'self' : ''}), microphone=(), geolocation=(${/^\/checkout\/?$/.test(url.pathname) ? 'self' : ''}), payment=()`);
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000');

  const policy = headers.get('Content-Security-Policy');
  // A rewrite to the 404 page passes through here twice.
  if (policy && !policy.includes('default-src')) {
    const supabase = env.SUPABASE_URL ? ` ${new URL(env.SUPABASE_URL).origin}` : '';
    headers.set(
      'Content-Security-Policy',
      [
        policy.replace(/;\s*$/, '').replace(/script-src /, desk ? "script-src 'wasm-unsafe-eval' " : 'script-src '),
        "default-src 'self'",
        `connect-src 'self'${supabase}`,
        `img-src 'self' data: blob: https:${supabase}`,
        // Films of products come from our own address. The desk shows a new one before it is saved.
        "media-src 'self' blob:",
        // The alerts of the staff desk: public/desk-sw.js.
        "worker-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
    );
  }
  return response;
});
