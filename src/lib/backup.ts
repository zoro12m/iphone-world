import { ApiError } from './api';
import { env } from './env';
import { isConfigured, rpcBytes } from './supabase';

/**
 * A copy of the shop's data every day, because the free database plan makes none. The copies are kept in Cloudflare KV: private, and
 * with another company than the database. The Worker never reads a copy into objects, so even a large one costs it almost no work.
 *
 *   last                        when the newest copy was made, so the job that runs every 15 minutes needs one small look
 *   copy/<moment>               a copy, or the first part of a large one, written last: a copy that is listed is complete
 *   part/<moment>/<number>      the other parts of a large one
 *
 * scripts/restore-backup.mjs puts a copy back into an empty database.
 */
export interface Copy {
  /** The moment it was made, and its name. */
  at: string;
  bytes: number;
  parts: number;
  products: number;
  orders: number;
}

const DAY = 86_400_000, WEEK = 7 * DAY;
/** A little less than a day, so the copy does not come later and later. */
const EVERY = DAY - 20 * 60_000;
/** One value in KV can be 25 MiB. */
const PART = 20 * 1024 * 1024;

export const backupsOn = () => Boolean(env.BACKUPS && isConfigured());
const store = () => {
  if (!env.BACKUPS || !isConfigured()) throw new ApiError(503, 'backups_off', 'Backups are not switched on yet.');
  return env.BACKUPS;
};

export const lastCopy = async () => (backupsOn() ? store().get<Copy>('last', 'json') : null);

/** Newest first. */
export async function copies(): Promise<Copy[]> {
  const { keys } = await store().list<Omit<Copy, 'at'>>({ prefix: 'copy/' });
  return keys.map((k) => ({ bytes: 0, parts: 1, products: 0, orders: 0, ...k.metadata, at: k.name.slice(5) })).sort((a, b) => b.at.localeCompare(a.at));
}

/** What the database says at the end of a copy: how many rows each table has, and that nothing is missing. */
export function readEnd(bytes: Uint8Array): Record<string, number> {
  const end = new TextDecoder().decode(bytes.subarray(-8000));
  const from = end.lastIndexOf('"rows":');
  try {
    const { rows, complete } = JSON.parse(`{${end.slice(from)}`);
    if (from >= 0 && complete === true && rows) return rows;
  } catch { /* It stops somewhere in the middle. */ }
  throw new Error('The copy did not arrive complete, so it was not kept.');
}

/** Copies that can go. Kept are the newest of each of the last 7 days and of each of the last 12 weeks that have one, and always the newest three. */
export function tooOld(all: string[]): string[] {
  const weeks = new Set<number>(), days = new Set<number>();
  return [...all].sort().reverse().filter((at, i) => {
    const week = Math.floor(Date.parse(at) / WEEK), day = Math.floor(Date.parse(at) / DAY);
    const first = !weeks.has(week), ofDay = !days.has(day);
    weeks.add(week);
    days.add(day);
    return i >= 3 && !(first && weeks.size <= 12) && !(ofDay && days.size <= 7);
  });
}

export async function makeCopy(): Promise<Copy> {
  const kv = store();
  const bytes = await rpcBytes('export_shop');
  const rows = readEnd(bytes);
  const at = new Date().toISOString();
  const parts = Math.ceil(bytes.byteLength / PART);
  const about = { bytes: bytes.byteLength, parts, products: rows.products ?? 0, orders: rows.orders ?? 0 };
  const part = (n: number) => bytes.subarray(n * PART, (n + 1) * PART);
  for (let n = 1; n < parts; n++) await kv.put(`part/${at}/${n}`, part(n));
  await kv.put(`copy/${at}`, part(0), { metadata: about });
  const copy = { at, ...about };
  await kv.put('last', JSON.stringify(copy));
  // Only now, with a new good copy in place. If this fails, the old ones wait until tomorrow.
  try {
    const known = await copies();
    const old = new Set(tooOld([at, ...known.map((c) => c.at).filter((x) => x !== at)]));
    for (const c of known) {
      if (!old.has(c.at)) continue;
      await kv.delete(`copy/${c.at}`);
      for (let n = 1; n < c.parts; n++) await kv.delete(`part/${c.at}/${n}`);
    }
  } catch (error) {
    console.error(JSON.stringify({ event: 'backup_tidy_failed', error: String(error) }));
  }
  return copy;
}

/** For the job that runs every 15 minutes: makes a copy when the last one is a day old. */
export async function dailyCopy(now = Date.now()): Promise<Copy | null> {
  if (!backupsOn()) return null;
  const last = await lastCopy();
  return last && now - Date.parse(last.at) < EVERY ? null : makeCopy();
}

/** The whole file, one part after the other. */
export async function openCopy(at: string): Promise<ReadableStream<Uint8Array>> {
  // Asked for by name and not looked up in the list, which can take a minute to know a new copy.
  const known = /^[\d:.TZ-]{20,30}$/.test(at) ? await store().getWithMetadata<Partial<Copy>>(`copy/${at}`, 'stream') : null;
  if (!known?.value) throw new ApiError(404, 'copy_gone', 'That copy is not there any more. Choose another one.');
  const first = known.value, parts = known.metadata?.parts ?? 1;
  if (parts === 1) return first;
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const join = async () => {
    await first.pipeTo(writable, { preventClose: true });
    for (let n = 1; n < parts; n++) {
      const next = await store().get(`part/${at}/${n}`, 'stream');
      if (!next) throw new Error(`Part ${n} of the copy is missing.`);
      await next.pipeTo(writable, { preventClose: true });
    }
    await writable.close();
  };
  // A part that cannot be read breaks the download off, so half a file never looks like a whole one.
  void join().catch((error) => writable.abort(error).catch(() => {}));
  return readable;
}
