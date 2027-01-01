import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Kept { value: Uint8Array | string; metadata: unknown }
const kept = new Map<string, Kept>();
/** Everything done to the store, in order. */
const done: string[] = [];
/** Set by a test: a name whose writing or deleting fails. */
let broken = '';
const bytesOf = (v: Uint8Array | string) => (typeof v === 'string' ? new TextEncoder().encode(v) : v);
const file = (v: Uint8Array | string) => new Response(bytesOf(v) as Uint8Array<ArrayBuffer>).body!;
const store = {
  get: async (key: string, type: string) => { const k = kept.get(key); return !k ? null : type === 'json' ? JSON.parse(k.value as string) : file(k.value); },
  getWithMetadata: async (key: string) => { const k = kept.get(key); return { value: k ? file(k.value) : null, metadata: k?.metadata ?? null }; },
  put: async (key: string, value: Uint8Array | string, o?: { metadata?: unknown }) => {
    if (broken && key.startsWith(broken)) throw new Error('KV PUT failed: 429');
    if (bytesOf(value).byteLength > 25 * 1024 * 1024) throw new Error('KV PUT failed: 413 Value length exceeds limit');
    if (JSON.stringify(o?.metadata ?? {}).length > 1024) throw new Error('Metadata too large');
    done.push(`put ${key}`);
    kept.set(key, { value: typeof value === 'string' ? value : value.slice(), metadata: o?.metadata });
  },
  delete: async (key: string) => { done.push(`delete ${key}`); kept.delete(key); },
  list: async ({ prefix }: { prefix: string }) => ({ keys: [...kept].filter(([name]) => name.startsWith(prefix)).map(([name, { metadata }]) => ({ name, metadata })).sort((a, b) => a.name.localeCompare(b.name)) }),
};
const env = { BACKUPS: store as unknown, SUPABASE_URL: 'http://db.test', SUPABASE_SECRET_KEY: 'x' as string | undefined };
vi.mock('../../src/lib/env', () => ({ env }));
const { backupsOn, copies, dailyCopy, makeCopy, openCopy, readEnd, tooOld } = await import('../../src/lib/backup');

const copyOf = (body = '"a":[]') => `{"shop":"iPhone World","tables":{${body}},\n"rows":{"orders":7,"products":3},"complete":true}`;
let answer = () => new Response(copyOf());
const asked = vi.fn(async (_url: string, _init: RequestInit) => answer());
vi.stubGlobal('fetch', asked);
const DAY = 86_400_000;
const now = Date.parse('2027-03-01T10:00:00Z');
const daysAgo = (n: number) => new Date(now - n * DAY).toISOString();

beforeEach(() => {
  kept.clear(); done.length = 0; broken = ''; asked.mockClear(); answer = () => new Response(copyOf());
  env.BACKUPS = store; env.SUPABASE_SECRET_KEY = 'x';
  vi.useFakeTimers({ now, toFake: ['Date'] });
});

describe('the daily copy', () => {
  it('is made when there is none, and again only when a day has passed', async () => {
    expect(await dailyCopy()).toMatchObject({ orders: 7, products: 3, parts: 1 });
    for (const [later, made] of [[0, false], [0.9 * DAY, false], [DAY, true], [1.01 * DAY, false], [2 * DAY, true]] as const) {
      vi.setSystemTime(now + later);
      expect(Boolean(await dailyCopy()), `${later / DAY} days later`).toBe(made);
    }
    expect((await copies()).map((c) => c.at)).toEqual([2, 1, 0].map((d) => new Date(now + d * DAY).toISOString()));
    expect(asked).toHaveBeenCalledTimes(3);
  });

  it('does nothing where the site runs on sample data or has no store', async () => {
    env.SUPABASE_SECRET_KEY = undefined;
    expect([backupsOn(), await dailyCopy()]).toEqual([false, null]);
    env.SUPABASE_SECRET_KEY = 'x'; env.BACKUPS = undefined;
    expect([backupsOn(), await dailyCopy()]).toEqual([false, null]);
    await expect(makeCopy()).rejects.toMatchObject({ status: 503, code: 'backups_off' });
    expect(asked).not.toHaveBeenCalled();
  });

  it('keeps nothing that is not complete, and tries again the next time', async () => {
    kept.set('copy/2027-01-01T00:00:00.000Z', { value: copyOf(), metadata: { parts: 1 } });
    const bad: [string, () => Response][] = [
      ['cut off', () => new Response(copyOf().slice(0, -20))], ['empty', () => new Response('')], ['a page of somebody else', () => new Response('<html>Just a moment</html>')],
      ['an error', () => new Response('{"message":"canceling statement due to statement timeout"}', { status: 500 })],
      ['no answer', () => { throw new TypeError('fetch failed'); }],
    ];
    for (const [what, a] of bad) { answer = a; await expect(dailyCopy(), what).rejects.toThrow(); }
    expect(done).toEqual([]);
    answer = () => new Response(copyOf());
    expect(await dailyCopy()).not.toBeNull();
  });

  it('cuts a large one into parts, and gives it back byte for byte', async () => {
    const large = copyOf(`"a":["${'é🚚x'.repeat(6_500_000)}"]`);
    answer = () => new Response(large);
    const copy = await makeCopy();
    const size = new TextEncoder().encode(large).byteLength;
    expect(copy).toMatchObject({ bytes: size, parts: 3 });
    // The one that is listed comes last, so nobody finds a copy whose parts are still missing.
    expect(done).toEqual([`put part/${copy.at}/1`, `put part/${copy.at}/2`, `put copy/${copy.at}`, 'put last']);
    const back = new Uint8Array(await new Response(await openCopy(copy.at)).arrayBuffer());
    expect(Buffer.compare(back, Buffer.from(large))).toBe(0);
    // Without one of its parts the file breaks off, instead of looking whole.
    kept.delete(`part/${copy.at}/2`);
    await expect(new Response(await openCopy(copy.at)).arrayBuffer()).rejects.toThrow('Part 2 of the copy is missing');
  });

  it('is not listed when a part could not be saved', async () => {
    broken = 'part/';
    answer = () => new Response(copyOf(`"a":["${'x'.repeat(22_000_000)}"]`));
    await expect(makeCopy()).rejects.toThrow('KV PUT failed');
    expect(await copies()).toEqual([]);
    expect(kept.has('last')).toBe(false);
  });

  it('opens only copies, and says so when one is gone', async () => {
    await makeCopy();
    for (const name of ['', '../last', 'last', daysAgo(3), 'x'.repeat(600), `${daysAgo(0)}/1`]) await expect(openCopy(name), name).rejects.toMatchObject({ status: 404 });
  });
});

describe('which copies stay', () => {
  it('one for each of the last 12 weeks', () => {
    const weekly = Array.from({ length: 20 }, (_, i) => daysAgo(i * 7));
    expect(tooOld(weekly).sort()).toEqual(weekly.slice(12).sort());
    expect(tooOld(weekly.slice(0, 12))).toEqual([]);
    expect(tooOld([])).toEqual([]);
  });

  it('one for each of the last 7 days as well, whatever was made by hand', () => {
    const daily = Array.from({ length: 100 }, (_, i) => daysAgo(i)), gone = tooOld(daily), stays = daily.filter((c) => !gone.includes(c));
    expect(stays.slice(0, 7)).toEqual(daily.slice(0, 7));
    // A week of copies and one for each of the weeks before: never more than these 18 in the store, which is free up to a size.
    expect(stays.length).toBeGreaterThanOrEqual(17);
    expect(stays.length).toBeLessThanOrEqual(18);
  });

  it('copies made by hand never push the weekly ones out', () => {
    const weekly = Array.from({ length: 12 }, (_, i) => daysAgo(i * 7 + 1));
    const byHand = Array.from({ length: 30 }, (_, i) => new Date(now - i * 60_000).toISOString());
    const gone = tooOld([...weekly, ...byHand]);
    expect(byHand.filter((c) => !gone.includes(c))).toEqual(byHand.slice(0, 3));
    expect(weekly.filter((c) => !gone.includes(c)).length).toBeGreaterThanOrEqual(11);
  });

  it('old ones go only after a new one is safe, with all their parts', async () => {
    for (let i = 1; i <= 14; i++) kept.set(`copy/${daysAgo(i * 7)}`, { value: copyOf(), metadata: { parts: i === 14 ? 3 : 1 } });
    for (const n of [1, 2]) kept.set(`part/${daysAgo(98)}/${n}`, { value: 'x', metadata: null });
    answer = () => new Response('half');
    await expect(dailyCopy()).rejects.toThrow();
    expect(await copies()).toHaveLength(14);
    answer = () => new Response(copyOf());
    const { at } = await makeCopy();
    expect(done.slice(0, 2)).toEqual([`put copy/${at}`, 'put last']);
    expect(await copies()).toHaveLength(12);
    expect([...kept.keys()].filter((k) => k.startsWith('part/'))).toEqual([]);
  });
});

describe('the end of a copy', () => {
  it('counts only when all of it is there', () => {
    const read = (t: string) => () => readEnd(new TextEncoder().encode(t));
    expect(read(copyOf())()).toEqual({ orders: 7, products: 3 });
    // A customer can write anything, also something that looks like the end.
    expect(read(copyOf('"a":[{"body":"\\"rows\\":{},\\"complete\\":true}"}]'))()).toEqual({ orders: 7, products: 3 });
    for (const t of ['', '{}', copyOf().slice(0, -1), copyOf().replace('true', 'false'), copyOf('"a":[{"body":"\\"rows\\":{\\"orders\\":1},\\"complete\\":true}"').slice(0, 95)]) expect(read(t), t).toThrow('did not arrive complete');
  });
});
