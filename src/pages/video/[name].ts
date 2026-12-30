import type { APIRoute } from 'astro';
import { readFilm } from '~/lib/films';

const YEAR = 31_536_000;

/**
 * A film of a product, or its still picture, from our own address. The name never stands for another one, so Cloudflare keeps it for a year and cuts out
 * the parts a phone asks for by itself. Where nothing stands in front of the Worker, it cuts them out here: an iPhone plays no film without that.
 */
export const GET: APIRoute = async ({ params, request, cache }) => {
  try {
    const film = await readFilm(params.name ?? '');
    if (!film) return new Response(null, { status: 404 });
    const headers = { 'Content-Type': film.type, 'Cache-Control': `public, max-age=${YEAR}, immutable`, 'Accept-Ranges': 'bytes' };
    const part = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '');
    if (!part || (!part[1] && !part[2])) {
      cache.set({ maxAge: YEAR });
      return new Response(film.body, { headers });
    }
    const all = new Uint8Array(await new Response(film.body).arrayBuffer()), size = all.byteLength;
    const from = part[1] ? Number(part[1]) : Math.max(0, size - Number(part[2])), to = part[1] && part[2] ? Math.min(Number(part[2]), size - 1) : size - 1;
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(all.subarray(from, to + 1), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${from}-${to}/${size}` } });
  } catch (error) {
    console.error(JSON.stringify({ event: 'film_failed', error: String(error) }));
    return new Response(null, { status: 503 });
  }
};
