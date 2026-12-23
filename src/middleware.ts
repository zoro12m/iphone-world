import { defineMiddleware } from 'astro:middleware';
import { env } from '~/lib/env';
import { oldAddress } from '~/lib/old-links';

/** Security headers for every page and API answer. Files in public/ get theirs from public/_headers. */
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const now = oldAddress(url);
  if (now) return new Response(null, { status: 308, headers: { Location: now } });

  const response = await next();
  const headers = response.headers;
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000');

  const policy = headers.get('Content-Security-Policy');
  // A rewrite to the 404 page passes through here twice.
  if (policy && !policy.includes('default-src')) {
    const supabase = env.SUPABASE_URL ? ` ${new URL(env.SUPABASE_URL).origin}` : '';
    headers.set(
      'Content-Security-Policy',
      [
        policy.replace(/;\s*$/, ''),
        "default-src 'self'",
        `connect-src 'self'${supabase}`,
        `img-src 'self' data: blob: https:${supabase}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
    );
  }
  return response;
});
