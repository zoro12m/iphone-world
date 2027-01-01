import { findSubject, place, share, type Frame } from '~/lib/cutout';
import { growth } from '~/lib/enlarge';
import { HEAVIEST, SMALL } from '~/lib/photo-size';
import { boxOf } from '~/lib/studio';
import { openPhoto } from './open-photo';
import { SendError } from './send';
import type { Job } from './studio.worker';

/** The picture is shown up to 600 pixels wide, twice as many on a sharp screen. Below this the desk says that it is a little soft. No photo is refused for its size. */
const SHARP = 500;
const soft = (side: number) => `This photo is small (${side} pixels), so it looks a little soft up close. You can use it, and change it when you have a larger one.`;
/** How large a photo goes to have its background taken away. The product is only a part of it, so more than the shop shows. */
const TO_CUT = 2400;

/**
 * How large a finished photo may be as a JPEG, in bytes for each pixel: 250 KB for the largest one. Apple's devices write "0.9" far finer than others do,
 * about four times as large as the same photo in WebP, and every customer would wait for that.
 */
const PER_PIXEL = 0.1;

type Picture = ImageBitmap | HTMLCanvasElement;
/** One way a photo can look, ready to upload. `url` is there once it was. */
export interface Version { side: number; photo: Blob; copy: Blob | null; url?: Promise<string> }
/** A photo as somebody took it, and in the studio of the shop. `note` says why that did not work, or what a better photo needs. */
export interface Shot { source: Blob; original: Version; clear: Version | null; note: string | null }

function draw(width: number, height: number, how: (pen: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(width), height: Math.round(height) });
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.imageSmoothingQuality = 'high';
  how(pen);
  return { canvas, pen };
}

/** Draws a picture so that its short side has `side` pixels, and packs it as small as this browser can. A `finished` one is for the shop, the others are still worked on. */
async function pack(image: Picture, side: number, quality = 0.84, finished = false): Promise<{ canvas: HTMLCanvasElement; blob: Blob }> {
  const scale = side / Math.min(image.width, image.height);
  const { canvas, pen } = draw(image.width * scale, image.height * scale, (p) => p.drawImage(image, 0, 0, p.canvas.width, p.canvas.height));
  const as = (type: string, q = quality) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, q));
  let blob = await as('image/webp');
  // A table full of crumbs or a carpet can be too heavy to send.
  for (let q = quality - 0.12; blob?.type === 'image/webp' && blob.size > HEAVIEST && q > 0.3; q -= 0.12) blob = await as('image/webp', q);
  if (blob?.type !== 'image/webp') {
    // Safari cannot write WebP. It says nothing and gives a PNG, more than ten times as large. A JPEG has no see-through parts, so white goes behind it.
    pen.globalCompositeOperation = 'destination-over';
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    blob = await as('image/jpeg');
    for (let q = quality - 0.08; finished && blob && q > 0.6 && blob.size > canvas.width * canvas.height * PER_PIXEL; q -= 0.08) blob = await as('image/jpeg', q);
    for (let q = Math.min(quality, 0.76); blob && blob.size > HEAVIEST && q > 0.3; q -= 0.12) blob = await as('image/jpeg', q);
  }
  if (!blob) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
  return { canvas, blob };
}

/** Shrinks a photo to web size before it is sent, so uploads are quick and storage stays free. A larger one gets a small copy for lists. */
async function shrink(image: Picture, quality?: number): Promise<Version> {
  const side = Math.min(image.width, image.height), to = Math.round(side * Math.min(1, 1600 / Math.max(image.width, image.height)));
  const { canvas, blob } = await pack(image, to, quality, true);
  return { side: to, photo: blob, copy: to > SMALL ? (await pack(canvas, SMALL, quality, true)).blob : null };
}

/** Work on every pixel, done beside the page. Null where a browser does not let that happen, or when it does not come to an end. */
const beside = (job: Job) => new Promise<ArrayBuffer | 'late' | null>((done) => {
  try {
    const room = new Worker(new URL('./studio.worker.ts', import.meta.url), { type: 'module' });
    const end = (p: ArrayBuffer | 'late' | null) => { clearTimeout(late); room.terminate(); done(p); };
    const late = setTimeout(() => end('late'), 60_000);
    room.onmessage = (e: MessageEvent<ArrayBuffer>) => end(e.data);
    room.onerror = () => end(null);
    room.postMessage(job);
  } catch { done(null); }
});

/** A small photo, large enough for the shop: src/lib/enlarge.ts. Any other one comes back as it is, and so does one that could not be worked on. */
async function roomy(image: Picture): Promise<Picture> {
  const { width: w, height: h } = image, by = growth(w, h), to: [number, number] = [Math.round(w * by), Math.round(h * by)];
  if (by === 1) return image;
  const old = draw(w, h, (p) => p.drawImage(image, 0, 0)).pen.getImageData(0, 0, w, h).data;
  let made = await beside({ pixels: old.buffer, from: [w, h], to });
  if (made === 'late') return image;
  made ??= (await import('~/lib/enlarge')).enlarge(old, w, h, ...to).buffer as ArrayBuffer;
  return draw(...to, (p) => p.putImageData(new ImageData(new Uint8ClampedArray(made), to[0]), 0, 0)).canvas;
}

/** The product in the studio of the shop: straight, in good light, on a wall in its own colour. All of it is worked out in src/lib/studio.ts. */
async function develop(pixels: ImageData, whole: boolean, wall: boolean): Promise<ImageData | null> {
  const side = pixels.width, made = await beside({ pixels: pixels.data.buffer, side, whole, wall });
  if (made === 'late') return null;
  if (made) return new ImageData(new Uint8ClampedArray(made), side);
  // A browser that does not let it work beside the page still gets its photo. The page only stands still for a moment.
  const [{ cleanEdges }, { studio }] = await Promise.all([import('~/lib/cutout'), import('~/lib/studio')]);
  cleanEdges(pixels.data, side, side);
  return new ImageData(new Uint8ClampedArray(studio(pixels.data, side, whole, wall)), side);
}

/** The product alone, as a photo that looks like all the others of the shop. Without a picture, the note says why. `taken` is how large the photo was before it grew. */
async function clear(image: Picture, taken: { width: number; height: number }, framed: boolean, wall = true): Promise<{ picture: HTMLCanvasElement | null; note: string | null }> {
  const short = Math.min(image.width, image.height), sent = await pack(image, short * Math.min(1, TO_CUT / Math.max(image.width, image.height)), 0.92);
  const failed = 'The background could not be taken away just now. Tap Clear background to try again.';
  const ask = () => fetch('/api/staff/cutout', { method: 'POST', headers: { 'Content-Type': sent.blob.type }, body: sent.blob, signal: AbortSignal.timeout(40_000) }).catch(() => null);
  let res = await ask();
  // The shop wants every photo without its background, so a moment of trouble gets a second try.
  if (!res || res.status === 502) { await new Promise((done) => setTimeout(done, 1500)); res = await ask(); }
  if (!res?.ok) return { picture: null, note: ((await res?.json().catch(() => null)) as { message?: string } | null)?.message ?? failed };
  const cut = await res.blob().then((b) => createImageBitmap(b)).catch(() => null);
  if (!cut) return { picture: null, note: failed };
  try {
    const { width: w, height: h } = cut, look = 240 / Math.max(w, h);
    const copy = draw(w * look, h * look, (p) => p.drawImage(cut, 0, 0, p.canvas.width, p.canvas.height)), { width: lw, height: lh } = copy.canvas;
    const subject = findSubject(copy.pen.getImageData(0, 0, lw, lh).data, lw, lh);
    if (!subject) return { picture: null, note: framed ? 'The product cannot be told apart from what is around it. Take it again on something of another colour.' : 'It is not clear which thing in this photo is the product. Tap Frame the item, and show it.' };
    const { side, scale, x, y } = place(subject, w, h);
    /** The item itself, in the pixels of the photo as it came. */
    const wide = subject.width * taken.width, high = subject.height * taken.height, few = Math.max(wide, high) * 1.05 < SHARP * share(wide / high);
    const { canvas, pen } = draw(side, side, (p) => p.drawImage(cut, x, y, w * scale, h * scale));
    if (subject.loose.includes(1)) {
      const loose = draw(lw, lh, (p) => { const d = p.createImageData(lw, lh); subject.loose.forEach((on, i) => { d.data[i * 4 + 3] = on * 255; }); p.putImageData(d, 0, 0); });
      pen.globalCompositeOperation = 'destination-out';
      pen.drawImage(loose.canvas, x, y, w * scale, h * scale);
    }
    const photo = await develop(pen.getImageData(0, 0, side, side), !subject.cutOff, wall);
    if (!photo) return { picture: null, note: failed };
    pen.putImageData(photo, 0, 0);
    return {
      picture: canvas,
      note: subject.cutOff ? framed ? 'This ends in a straight line, where your frame ends. Make the frame a little larger.' : 'This ends in a straight line, where the photo ends. Take it again with some space around the product, or tap Frame the item if something else is in it.'
        : !few ? null : Math.min(taken.width, taken.height) < SHARP && !framed ? soft(Math.min(taken.width, taken.height)) : 'The product is small in this photo, so it is a little blurry. Take it from closer.',
    };
  } finally {
    cut.close();
  }
}

/** The product of what lies in the frame, or of the whole photo. */
async function alone(image: Picture, f?: Frame, wall = true, grown?: Picture) {
  if (!f) return clear(grown ?? await roomy(image), image, false, wall);
  const { width: w, height: h } = image, part = await createImageBitmap(image, Math.round(f.left * w), Math.round(f.top * h), Math.max(1, Math.round(f.width * w)), Math.max(1, Math.round(f.height * h)));
  try { return await clear(await roomy(part), part, true, wall); } finally { part.close(); }
}

/**
 * Gets a photo ready in both ways. With a frame, only what lies in it can be the product: for a photo with other things in it.
 * `studio` is off only for photos of the shop itself, where the background is what people want to see.
 */
export async function prepare(taken: Blob, frame?: Frame, studio = true): Promise<Shot> {
  const { image, file } = await openPhoto(taken);
  try {
    const side = Math.min(image.width, image.height), grown = await roomy(image);
    const [original, cut] = await Promise.all([shrink(grown), studio ? alone(image, frame, true, grown) : { picture: null, note: null }]);
    return { source: file, original, clear: cut.picture && await shrink(cut.picture, 0.9), note: cut.note ?? (!cut.picture && side < SHARP ? soft(side) : null) };
  } finally {
    image.close();
  }
}

/** How high an item without its wall is kept. The banner shows it half as high, and a sharp screen has twice the dots. */
const STANDS = 900;
/**
 * The item of a photo alone, without any wall and cut to its own size, for the banner of the home page. Without a version, the note says why it did not work.
 * `narrow` is something like a phone, of which three can stand behind each other.
 */
export async function standFree(taken: Blob, frame?: Frame): Promise<{ version: Version | null; narrow: boolean; note: string | null }> {
  const { image } = await openPhoto(taken);
  try {
    const { picture, note } = await alone(image, frame, false);
    const box = picture && boxOf(picture.getContext('2d')!.getImageData(0, 0, picture.width, picture.height).data, picture.width);
    if (!picture || !box) return { version: null, narrow: false, note };
    const by = Math.min(1, STANDS / Math.max(box.w, box.h)), { canvas } = draw(box.w * by, box.h * by, (p) => p.drawImage(picture, box.x, box.y, box.w, box.h, 0, 0, p.canvas.width, p.canvas.height));
    // Safari cannot write WebP and gives a PNG, which is seen through as well.
    const photo = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.9));
    if (!photo) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
    return { version: { side: Math.min(canvas.width, canvas.height), photo, copy: null }, narrow: box.w < box.h * 0.62, note };
  } finally {
    image.close();
  }
}

/** Sends one way of a photo to the shop. Only what is really used is sent, and only once. */
export function upload(v: Version): Promise<string> {
  const put = async (body: Blob, name: string) => {
    const res = await fetch(`/api/staff/photo${name}`, { method: 'POST', headers: { 'Content-Type': body.type }, body }).catch(() => null);
    const result = (await res?.json().catch(() => null)) as { url?: string; message?: string } | null;
    if (!res?.ok || !result?.url) throw new SendError(result?.message ?? 'The photo did not upload. Try again.', 'photo');
    return result.url;
  };
  v.url ??= (async () => {
    const id = crypto.randomUUID();
    // The small one first: the name of the large one promises that it is there.
    if (v.copy) await put(v.copy, `?name=${id}-${SMALL}w`);
    return put(v.photo, v.copy ? `?name=${id}-${v.side}w` : '');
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
