import { ApiError } from './api';
import { env } from './env';
import { select } from './supabase';
import { FILM, filmName } from './video';

/**
 * Where the films of products lie: Cloudflare KV, next to the Worker that shows them. Supabase counts what it sends, and films would use up its
 * 5 GB a month. The store is free up to 1 GB and then refuses, so films that no product shows any more are cleared away, and there is a limit for all.
 */
const DAY = 86_400_000;
const place = (name: string) => `film/${name}`;
const store = () => {
  if (!env.FILMS) throw new ApiError(503, 'films_off', 'Videos cannot be kept here yet.');
  return env.FILMS;
};

const starts = { mp4: /^.{4}ftyp/s, jpg: /^\xff\xd8\xff/ };
type Kind = keyof typeof starts;
const kindOf = (name: string) => filmName.exec(name)?.[3] as Kind | undefined;

/** Keeps a film, or the still picture of one, and says where it shows. */
export async function keepFilm(name: string, bytes: ArrayBuffer, now = Date.now()): Promise<string> {
  const kv = store(), kind = kindOf(name);
  if (!kind) throw new ApiError(422, 'film_name', 'The video did not upload. Try again.');
  if (bytes.byteLength > (kind === 'mp4' ? FILM.most : FILM.still)) throw new ApiError(413, 'film_size', 'That video is too large. Choose a shorter one.');
  // What a browser calls a file can be wrong, so the shop looks for itself.
  if (!starts[kind].test(String.fromCharCode(...new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength))))) throw new ApiError(415, 'film_type', 'That file is not a video we can show.');
  if (kind === 'mp4' && (await room(now)) + bytes.byteLength > FILM.all) {
    throw new ApiError(413, 'films_full', 'There is no room for one more video. Take the video off a product you do not show any more, then try again.');
  }
  await kv.put(place(name), new Uint8Array(bytes), { metadata: { bytes: bytes.byteLength, at: now } });
  return `/video/${name}`;
}

/** What lies there now, in bytes, after everything went that no product has shown for a day. */
async function room(now: number): Promise<number> {
  const kv = store(), used = new Set((await select<{ video_url: string }>('products?select=video_url&video_url=not.is.null')).map((p) => p.video_url.replace(/^\/video\/|\.mp4$/g, '')));
  let all = 0, cursor: string | undefined;
  do {
    const list = await kv.list<{ bytes: number; at: number }>({ prefix: 'film/', cursor });
    const old = list.keys.filter((k) => !used.has(k.name.replace(/^film\/|\.\w+$/g, '')) && now - (k.metadata?.at ?? 0) > DAY);
    // A few at a time: one request of the free plan may ask for 50 things.
    for (const k of old.slice(0, 20)) await kv.delete(k.name);
    all += list.keys.reduce((n, k) => n + (k.metadata?.bytes ?? 0), 0) - old.slice(0, 20).reduce((n, k) => n + (k.metadata?.bytes ?? 0), 0);
    cursor = list.list_complete === false ? list.cursor : undefined;
  } while (cursor);
  return all;
}

export async function readFilm(name: string): Promise<{ body: ReadableStream<Uint8Array>; type: string; size?: number } | null> {
  const kind = kindOf(name);
  if (!kind || !env.FILMS) return null;
  const { value: body, metadata } = await env.FILMS.getWithMetadata<{ bytes: number }>(place(name), { type: 'stream', cacheTtl: 86_400 });
  return body && { body, type: kind === 'mp4' ? 'video/mp4' : 'image/jpeg', size: metadata?.bytes };
}

/** Which part of a film a player asks for: "bytes=0-1", "bytes=500-" or, for the end of it, "bytes=-500". Null when it asks for all of it. */
export function partOf(range: string | null, size: number): { from: number; to: number } | 'none' | null {
  const [, start, end] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? [];
  if (!start && !end) return null;
  const from = start ? Number(start) : Math.max(0, size - Number(end)), to = start && end ? Math.min(Number(end), size - 1) : size - 1;
  return from > to ? 'none' : { from, to };
}

/** Only that part, piece by piece as it comes from the store. The Worker never holds a whole film, and stops reading once the part is sent. */
export function cutOut(film: ReadableStream<Uint8Array>, { from, to }: { from: number; to: number }): ReadableStream<Uint8Array> {
  let at = 0;
  return film.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(piece, out) {
      const begin = at;
      at += piece.byteLength;
      if (at > from) out.enqueue(piece.subarray(Math.max(0, from - begin), to + 1 - begin));
      if (at > to) out.terminate();
    },
  }));
}
