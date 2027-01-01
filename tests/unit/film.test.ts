import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bitsFor, FILM, filmAddress, filmName, isWide, shapeOf, sizeFor, stillOf } from '../../src/lib/video';

interface Kept { value: Uint8Array; metadata: { bytes: number; at: number } }
const kept = new Map<string, Kept>();
const store = {
  getWithMetadata: async (key: string) => { const k = kept.get(key); return { value: k ? new Response(k.value as Uint8Array<ArrayBuffer>).body : null, metadata: k?.metadata ?? null }; },
  put: async (key: string, value: Uint8Array, o: { metadata: Kept['metadata'] }) => { kept.set(key, { value, metadata: o.metadata }); },
  delete: async (key: string) => { kept.delete(key); },
  // Two at a time, so nothing counts on one answer holding everything.
  list: async ({ prefix, cursor }: { prefix: string; cursor?: string }) => {
    const all = [...kept].filter(([name]) => name.startsWith(prefix)).map(([name, { metadata }]) => ({ name, metadata })).filter((k) => !cursor || k.name > cursor).sort((a, b) => a.name.localeCompare(b.name));
    return { keys: all.slice(0, 2), list_complete: all.length <= 2, cursor: all[1]?.name };
  },
};
const env = { FILMS: store as unknown };
let used: string[] = [];
vi.mock('../../src/lib/env', () => ({ env }));
vi.mock('../../src/lib/supabase', () => ({ DbError: class extends Error {}, select: async () => used.map((video_url) => ({ video_url })) }));
const { cutOut, keepFilm, partOf, readFilm } = await import('../../src/lib/films');

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}-720x1280`;
const mp4 = () => new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode('ftypmp42'), 1, 2, 3]).buffer;
const jpg = () => new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1]).buffer;
const now = Date.parse('2027-01-10T10:00:00Z'), DAY = 86_400_000;
const lies = (n: number, bytes: number, days: number, end = 'mp4') => kept.set(`film/${id(n)}.${end}`, { value: new Uint8Array(3), metadata: { bytes, at: now - days * DAY } });
beforeEach(() => { kept.clear(); used = []; env.FILMS = store; });

describe('films of products', () => {
  it('keeps the shape, makes only a very small one larger, and has even sides', () => {
    expect(sizeFor(2160, 3840)).toEqual({ width: 720, height: 1280 });
    expect(sizeFor(1920, 1080)).toEqual({ width: 1280, height: 720 });
    expect(sizeFor(405, 721)).toEqual({ width: 406, height: 722 });
    // A film somebody sent in a chat. And a strip stays inside the longest side.
    expect(sizeFor(144, 256)).toEqual({ width: 240, height: 426 });
    expect(sizeFor(1600, 90)).toEqual({ width: 1280, height: 72 });
  });

  it('a long film weighs no more than there is room for', () => {
    for (const s of [1, 5, 15, 30, 45, FILM.long]) expect((s * (bitsFor(s) + 100_000)) / 8, `${s} seconds`).toBeLessThan(FILM.most * 0.8);
    expect(bitsFor(5)).toBeGreaterThan(2_000_000);
  });

  it('its name says its shape, and a name of something else is no film', () => {
    const url = `/video/${id(1)}.mp4`;
    expect([filmAddress.test(url), stillOf(url), shapeOf(url), isWide(url), isWide(url.replace('720x1280', '1280x720'))]).toEqual([true, `/video/${id(1)}.jpg`, '720 / 1280', false, true]);
    for (const x of ['last', 'copy/2026-12-30T10:00:00.000Z', `../${id(1)}.mp4`, `${id(1)}.html`, `${id(1)}.mp4/x`]) expect(filmName.test(x), x).toBe(false);
    for (const x of ['https://example.test/film.mp4', `/video/${id(1)}.jpg`, `https://x.test/video/${id(1)}.mp4`, `/video/${id(1)}.mp4?x`]) expect(filmAddress.test(x), x).toBe(false);
  });

  it('is there after it was sent, with its still picture', async () => {
    expect(await keepFilm(`${id(1)}.jpg`, jpg(), now)).toBe(`/video/${id(1)}.jpg`);
    expect(await keepFilm(`${id(1)}.mp4`, mp4(), now)).toBe(`/video/${id(1)}.mp4`);
    expect((await readFilm(`${id(1)}.mp4`))?.type).toBe('video/mp4');
    expect((await readFilm(`${id(1)}.jpg`))?.type).toBe('image/jpeg');
    expect([await readFilm(`${id(2)}.mp4`), await readFilm('last')]).toEqual([null, null]);
  });

  it('knows which part a player asks for', () => {
    expect([partOf(null, 100), partOf('bytes=-', 100), partOf('bytes=0-10,20-30', 100), partOf('lines=1-2', 100)]).toEqual([null, null, null, null]);
    expect([partOf('bytes=0-1', 100), partOf('bytes=40-', 100), partOf('bytes=-10', 100), partOf('bytes=90-500', 100), partOf('bytes=-500', 100)])
      .toEqual([{ from: 0, to: 1 }, { from: 40, to: 99 }, { from: 90, to: 99 }, { from: 90, to: 99 }, { from: 0, to: 99 }]);
    expect([partOf('bytes=100-', 100), partOf('bytes=9-3', 100)]).toEqual(['none', 'none']);
  });

  it('sends exactly that part, and reads no further than it has to', async () => {
    const film = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
    for (const [from, to] of [[0, 0], [0, 1], [0, 999], [99, 100], [100, 199], [250, 700], [999, 999]]) {
      let read = 0, stopped = false;
      const store = new ReadableStream<Uint8Array>({
        pull(out) { if (read >= 1000) return out.close(); out.enqueue(film.slice(read, read + 100)); read += 100; },
        cancel() { stopped = true; },
      });
      expect(new Uint8Array(await new Response(cutOut(store, { from, to }) as ReadableStream<Uint8Array<ArrayBuffer>>).arrayBuffer()), `${from} to ${to}`).toEqual(film.slice(from, to + 1));
      if (to < 700) { expect(stopped, `${from} to ${to} stops`).toBe(true); expect(read).toBeLessThanOrEqual(to + 300); }
    }
  });

  it('takes only what it says it is, and not too much of it', async () => {
    await expect(keepFilm(`${id(1)}.mp4`, jpg())).rejects.toMatchObject({ status: 415 });
    await expect(keepFilm(`${id(1)}.jpg`, mp4())).rejects.toMatchObject({ status: 415 });
    await expect(keepFilm('copy/x', mp4())).rejects.toMatchObject({ status: 422 });
    await expect(keepFilm(`${id(1)}.mp4`, new ArrayBuffer(FILM.most + 1))).rejects.toMatchObject({ status: 413, code: 'film_size' });
    env.FILMS = undefined;
    await expect(keepFilm(`${id(1)}.mp4`, mp4())).rejects.toMatchObject({ status: 503 });
    expect(await readFilm(`${id(1)}.mp4`)).toBeNull();
  });

  it('clears away what no product shows any more, and never one that somebody may still save', async () => {
    lies(1, 9e6, 40); lies(1, 1e5, 40, 'jpg'); lies(2, 9e6, 40); lies(2, 1e5, 40, 'jpg'); lies(3, 9e6, 0.5);
    used = [`/video/${id(2)}.mp4`];
    await keepFilm(`${id(4)}.mp4`, mp4(), now);
    expect([...kept.keys()].sort()).toEqual([`film/${id(2)}.jpg`, `film/${id(2)}.mp4`, `film/${id(3)}.mp4`, `film/${id(4)}.mp4`]);
  });

  it('leaves room for the weekly copies of the shop, and says what to do', async () => {
    for (let n = 1; n <= 50; n++) lies(n, 1e7, 3);
    used = Array.from({ length: 50 }, (_, n) => `/video/${id(n + 1)}.mp4`);
    await expect(keepFilm(`${id(60)}.mp4`, mp4(), now)).rejects.toMatchObject({ status: 413, code: 'films_full' });
    used = used.slice(1);
    await keepFilm(`${id(60)}.mp4`, mp4(), now);
    expect(kept.has(`film/${id(1)}.mp4`)).toBe(false);
  });
});
