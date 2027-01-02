import type { Frame } from '~/lib/cutout';
import { RECIPE } from '~/lib/photo-size';
import { openPhoto } from './open-photo';
import { SendError } from './send';
import { sharpened } from './sharp';
import type { Made, Order, Packed, Page } from './studio-work';
import type { Hear, Tell as Said } from './studio.worker';

/** One way a photo can look, ready to upload. `url` is there once it did. */
export interface Version extends Packed { url?: Promise<string> }
/** A photo as somebody took it, and in the studio of the shop. `original` keeps its background: it is made only when it is wanted. `note` says why the other one is missing, or what a better photo needs. */
export interface Shot { source: Blob; original: Version | null; clear: Version | null; note: string | null }
/** Hears how far it is while a photo is made ready, in words for the desk. */
export type Tell = (says: string) => void;
/** Gets a first look at the photo, long before it is done. */
export type Show = (photo: Blob) => void;
type Want = Order extends infer O ? O extends Order ? Omit<O, 'image'> : never : never;

/** Something only Cloudflare can do with a photo: src/pages/api/staff/cutout.ts. A moment of trouble gets a second try. In words when it did not work. */
async function cut(photo: Blob): Promise<Blob | string> {
  const failed = 'The background could not be taken away just now. Tap Clear background to try again.';
  const ask = () => fetch('/api/staff/cutout', { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo, signal: AbortSignal.timeout(40_000) }).catch(() => null);
  let res = await ask();
  if (!res || res.status === 502) { await new Promise((done) => setTimeout(done, 1500)); res = await ask(); }
  if (!res?.ok) return ((await res?.json().catch(() => null)) as { message?: string } | null)?.message ?? failed;
  return res.blob().catch(() => failed);
}

/** How long it may say nothing while it waits for nobody, in milliseconds. */
const SILENT = 60_000;
/** Whether this browser can draw beside the page. One that cannot does it on the page, which then stands still for a moment. */
const apart = () => { try { return typeof Worker !== 'undefined' && Boolean(new OffscreenCanvas(1, 1).getContext('2d')); } catch { return false; } };
/** Hands a photo to studio-work.ts, beside the page. `file` is one that every browser can open again. */
async function work(of: Blob, want: Want, tell: Tell = () => {}, show: Show = () => {}): Promise<Made & { file: Blob }> {
  const { image, file } = await openPhoto(of), wrong = () => new SendError('That photo could not be prepared. Try another one.', 'photo');
  const page: Page = { cut, draw: (pixels, w, h, k, where) => sharpened(pixels, w, h, k, where, (part) => tell(`Making it sharper: ${Math.round(part * 100)}%`)), tell, show };
  const here = async (image: ImageBitmap) => ({ ...await (await import('./studio-work')).work({ ...want, image }, page), file });
  if (!apart()) return here(image);
  const room = new Worker(new URL('./studio.worker.ts', import.meta.url), { type: 'module' });
  let late = 0, heard = false, open = 0;
  const made = await new Promise<Made | null>((done, fail) => {
    const wait = () => { clearTimeout(late); if (!open) late = window.setTimeout(() => fail(wrong()), SILENT); };
    const back = async (n: number, answer: Promise<unknown>) => { open++; wait(); const got = await answer.catch(() => null); open--; room.postMessage({ n, answer: got } satisfies Hear); wait(); };
    room.onmessage = ({ data }: MessageEvent<Said>) => {
      heard = true;
      if ('made' in data) return done(data.made);
      if ('wrong' in data) { console.warn('photo', data.wrong); return fail(wrong()); }
      if ('says' in data) tell(data.says); else if ('show' in data) show(data.show);
      else void back(data.n, data.ask === 'cut' ? page.cut(data.photo) : page.draw(...data.with));
      wait();
    };
    // One that never began is no reason to go without the photo.
    room.onerror = () => (heard ? fail(wrong()) : done(null));
    wait();
    room.postMessage({ order: { ...want, image } } satisfies Hear, [image]);
  }).finally(() => { clearTimeout(late); room.terminate(); });
  return made ? { ...made, file } : here(await createImageBitmap(file));
}

/**
 * Gets a photo ready for the shop: without its background, in the studio, as sharp as it can be. With a frame, only what lies in it can be the product: for a photo with other things in it.
 * `studio` is off only for photos of the shop itself, where the background is what people want to see.
 */
export async function prepare(taken: Blob, { frame, studio = true, tell, show }: { frame?: Frame; studio?: boolean; tell?: Tell; show?: Show } = {}): Promise<Shot> {
  const { file, whole, clear, note } = await work(taken, { make: 'photo', studio, frame }, tell, show);
  return { source: file, original: whole, clear, note };
}
/** The same photo with its background, for who wants it back. */
export const withWall = async (source: Blob, tell?: Tell): Promise<Version> => (await work(source, { make: 'photo', studio: false }, tell)).whole!;

/** An item alone, without any wall and cut to its own size, for the banner of the home page. Without a version, the note says why it did not work. `narrow` is something like a phone, of which three can stand behind each other. */
export interface Free { version: Version | null; narrow: boolean; note: string | null }
export async function standFree(taken: Blob, frame?: Frame, tell?: Tell): Promise<Free> {
  const { free, narrow, note } = await work(taken, { make: 'photo', studio: true, free: 'only', frame }, tell);
  return { version: free, narrow, note };
}
/** A new photo for the banner, both in the studio and alone. Once through for the two of them. */
export async function prepareFree(taken: Blob, tell?: Tell): Promise<Shot & { free: Free }> {
  const { file, whole, clear, free, narrow, note } = await work(taken, { make: 'photo', studio: true, free: 'too' }, tell);
  return { source: file, original: whole, clear, note, free: { version: free, narrow, note } };
}

/**
 * A photo the shop has already, once more as sharp as it can be: for those that were added before there was a network for it. One without a wall keeps none, and nothing is taken away from it.
 * Otherwise it says why not: it is fine as it is, or this device cannot do it.
 */
export async function sharper(url: string, free: boolean, tell?: Tell): Promise<Version | 'fine' | 'cannot'> {
  const made = await work(await fetchPhoto(url), { make: 'sharper', free }, tell);
  return made.free ?? made.whole ?? (made.missed ? 'cannot' : 'fine');
}

/** Sends one way of a photo to the shop. Only what is really used is sent, and only once. */
export function upload(v: Version): Promise<string> {
  const put = async (body: Blob, name: string) => {
    const res = await fetch(`/api/staff/photo${name}`, { method: 'POST', headers: { 'Content-Type': body.type, 'X-Photo': RECIPE }, body }).catch(() => null);
    const result = (await res?.json().catch(() => null)) as { url?: string; message?: string } | null;
    if (!res?.ok || !result?.url) throw new SendError(result?.message ?? 'The photo did not upload. Try again.', 'photo');
    return result.url;
  };
  v.url ??= (async () => {
    const id = crypto.randomUUID();
    // All at once. The name of the large one promises that the others are there, so it counts only when they all are.
    const [url] = await Promise.all([put(v.photo, `?name=${id}${v.copies.length ? `-${v.side}w${v.copies.length > 1 ? 'm' : ''}` : '-'}s`), ...v.copies.map((c) => put(c.photo, `?name=${id}-${c.side}w`))]);
    return url;
  })().catch((error) => { v.url = undefined; throw error; });
  return v.url;
}

/** Where the shop shows a photo it has already. Never straight from the store of Supabase, which counts what it sends. */
export const ownAddress = (url: string) => url.replace(/^https?:\/\/.*\/storage\/v1\/object\/public\/products\/products\/(?=[^/]+$)/, '/img/');

export async function fetchPhoto(url: string): Promise<Blob> {
  const res = await fetch(ownAddress(url)).catch(() => null);
  if (!res?.ok) throw new SendError('That photo could not be opened. Try again.', 'photo');
  return res.blob();
}
