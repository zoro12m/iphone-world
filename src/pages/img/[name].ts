import type { APIRoute } from 'astro';
import { isConfigured, readPhoto } from '~/lib/supabase';

const types: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif' };
const YEAR = 31_536_000;

/**
 * A photo the shop uploaded, from our own address: see src/lib/photos.ts for why. Its name never stands for another picture, so Cloudflare and
 * the browser keep it for a year. Only names the desk gives a photo are looked up.
 */
export const GET: APIRoute = async ({ params, cache }) => {
  const [, type] = /^[0-9a-f-]{36}(?:-\d{3,4}wm?s?|-s)?\.(webp|jpg|png|avif)$/.exec(params.name ?? '') ?? [];
  if (!type || !isConfigured()) return new Response(null, { status: 404 });
  try {
    const photo = await readPhoto(params.name!);
    if (!photo) return new Response(null, { status: 404 });
    cache.set({ maxAge: YEAR });
    return new Response(photo, { headers: { 'Content-Type': types[type], 'Cache-Control': `public, max-age=${YEAR}, immutable` } });
  } catch (error) {
    console.error(JSON.stringify({ event: 'photo_failed', error: String(error) }));
    return new Response(null, { status: 503 });
  }
};
