import type { APIRoute } from 'astro';
import { cutOut, partOf, readFilm } from '~/lib/films';

const YEAR = 31_536_000;

/**
 * A film of a product, or its still picture, from our own address. The name never stands for another one, so Cloudflare keeps it for a year and cuts out
 * the parts a phone asks for by itself. Where nothing stands in front of the Worker, it cuts them out here: an iPhone plays no film without that.
 */
export const GET: APIRoute = async ({ params, request, cache }) => {
  try {
    const film = await readFilm(params.name ?? '');
    if (!film) return new Response(null, { status: 404 });
    const { body, size = 0 } = film, headers = { 'Content-Type': film.type, 'Cache-Control': `public, max-age=${YEAR}, immutable`, 'Accept-Ranges': 'bytes' };
    const part = size ? partOf(request.headers.get('Range'), size) : null;
    if (!part) {
      cache.set({ maxAge: YEAR });
      return new Response(body, { headers });
    }
    if (part === 'none') {
      await body.cancel();
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    const { from, to } = part, piece = cutOut(body, part);
    // Says how long the part is, which a stream alone does not.
    return new Response(typeof FixedLengthStream === 'undefined' ? piece : piece.pipeThrough(new FixedLengthStream(to - from + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${from}-${to}/${size}` } });
  } catch (error) {
    console.error(JSON.stringify({ event: 'film_failed', error: String(error) }));
    return new Response(null, { status: 503 });
  }
};
