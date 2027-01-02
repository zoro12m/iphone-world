import { findSubject, LARGEST, place, share, type Frame } from '~/lib/cutout';
import { growth, ROOMY } from '~/lib/enlarge';
import { HEAVIEST, MIDDLE, RECIPE, SMALL } from '~/lib/photo-size';
import { boxOf } from '~/lib/studio';
import { openPhoto } from './open-photo';
import { SendError } from './send';
import { sharpened } from './sharp';
import type { Job } from './studio-work';

/** Every photo ends up in the same high resolution. One that came with less than this is looked at once more by whoever adds it. No photo is refused for its size. */
const SHARP = 500;
/** What the desk says about a small photo: when it was made `sharp`, and when that did not work. */
const came = (side: number, sharp: boolean) => sharp ? `This photo came small (${side} pixels), so it was made larger and sharper. Look at it once: a larger photo is always truer.`
  : `This photo is small (${side} pixels), so it looks a little soft up close. You can use it, and change it when you have a larger one.`;
/** Of one that has many pixels, and is soft all the same. */
const SOFT = 'This photo was a little soft, so it was made sharper. Look at it once: one that was sharp from the start is always truer.';
/** How large a photo goes to have its background taken away. The product is only a part of it, so more than the shop shows. */
const TO_CUT = 2400;

/**
 * How large a finished photo may be as a JPEG, in bytes for each pixel: 320 KB for the largest one, and 140 KB for the one a phone gets. Apple's devices write "0.9" far finer than others do,
 * about four times as large as the same photo in WebP, and every customer would wait for that.
 */
const PER_PIXEL = 0.08;

type Picture = ImageBitmap | HTMLCanvasElement;
/** One way a photo can look, ready to upload. `copies` are the smaller sizes it gets on the way: most photos have two ways, and only one of them goes up. `url` is there once it did. */
export interface Version { side: number; photo: Blob; copies: number[]; url?: Promise<string> }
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
  // A browser that makes a photo smaller takes some of its bite. What the shop shows gets it back.
  if (finished && scale < 0.95) {
    const { width: wide, height: high } = canvas, made = await beside({ pixels: pen.getImageData(0, 0, wide, high).data.buffer, wide, high });
    if (made !== 'late') pen.putImageData(new ImageData(new Uint8ClampedArray(made), wide), 0, 0);
  }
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
    for (let q = quality - 0.08; finished && blob && q > 0.45 && blob.size > canvas.width * canvas.height * PER_PIXEL; q -= 0.08) blob = await as('image/jpeg', q);
    for (let q = Math.min(quality, 0.76); blob && blob.size > HEAVIEST && q > 0.3; q -= 0.12) blob = await as('image/jpeg', q);
  }
  if (!blob) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
  return { canvas, blob };
}

/** Shrinks a photo to web size before it is sent, so uploads are quick and storage stays free. Later it gets smaller copies for lists and for phones, only where that saves something. */
async function shrink(image: Picture, quality?: number): Promise<Version> {
  const side = Math.min(image.width, image.height), to = Math.round(side * Math.min(1, ROOMY / Math.max(image.width, image.height)));
  return { side: to, photo: (await pack(image, to, quality, true)).blob, copies: [SMALL, MIDDLE].filter((n) => to > n * 1.15) };
}

/** Work on every pixel, done beside the page. A browser that does not let that happen does it on the page, which then stands still for a moment. */
const beside = (job: Job) => new Promise<ArrayBuffer | 'late' | null>((done) => {
  try {
    const room = new Worker(new URL('./studio.worker.ts', import.meta.url), { type: 'module' });
    const end = (p: ArrayBuffer | 'late' | null) => { clearTimeout(late); room.terminate(); done(p); };
    const late = setTimeout(() => end('late'), 60_000);
    room.onmessage = (e: MessageEvent<ArrayBuffer>) => end(e.data);
    room.onerror = () => end(null);
    room.postMessage(job);
  } catch { done(null); }
}).then(async (made) => made ?? (await import('./studio-work')).work(job));

/** Something only Cloudflare can do with a photo: src/lib/pictures.ts. A moment of trouble gets a second try. */
async function atCloudflare(path: string, photo: Blob): Promise<Response | null> {
  const ask = () => fetch(`/api/staff/${path}`, { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo, signal: AbortSignal.timeout(40_000) }).catch(() => null);
  const res = await ask();
  if (res && res.status !== 502) return res;
  await new Promise((done) => setTimeout(done, 1500));
  return ask();
}

/** A photo as large as the shop wants it. `sharp` when the network drew what was missing, `soft` when it had many pixels but little to see on them, and `missed` when it needed the network and did not get it. */
interface Grown { picture: Picture; sharp: boolean; soft: boolean; missed: boolean }
/** How large the photo is that a soft one is held against. More is too much for the memory of a phone. */
const WHOLE = 1200;
/** Hears how far it is while a photo is made sharper, in words for the desk. */
export type Tell = (says: string) => void;
/**
 * A photo in high resolution: src/lib/enlarge.ts. One that is small, or large but soft, is drawn anew from what there really is to see on it. Any other one comes
 * back as it is, and so does one that could not be worked on.
 */
async function roomy(image: Picture, long = ROOMY, tell?: Tell): Promise<Grown> {
  const sized = (w: number, h: number, by: number): [number, number] => [Math.round(w * by), Math.round(h * by)];
  const pixels = (w: number, h: number) => draw(w, h, (p) => p.drawImage(image, 0, 0, w, h)).pen.getImageData(0, 0, w, h).data.buffer;
  const canvas = (made: ArrayBuffer, [w, h]: [number, number]) => draw(w, h, (p) => p.putImageData(new ImageData(new Uint8ClampedArray(made), w), 0, 0)).canvas;
  const now = sized(image.width, image.height, Math.min(1, long / Math.max(image.width, image.height)));
  const looked = await beside({ pixels: pixels(...now), look: now }), part = looked === 'late' ? 1 : new Float32Array(looked)[0];
  const from = sized(...now, part), by = growth(...from, long);
  if (by > 1) {
    const to = sized(...from, by), k = by > 2 ? 4 : 2, all = await sharpened(pixels(...from), ...from, k, (done) => tell?.(`Making it sharper: ${Math.round(done * 100)}%`));
    // A soft one is also held against all of it, so no faint mark on a phone gets lost.
    const size = sized(...now, Math.min(1, WHOLE / Math.max(...now)));
    const made = all && await beside({ pixels: pixels(...from), from, to, made: { all, k, ...(size[0] > from[0] && { whole: { pixels: pixels(...size), size } }) } });
    if (made && made !== 'late') return { picture: canvas(made, to), sharp: true, soft: part < 1, missed: false };
  }
  const to = sized(...now, growth(...now, long)), made = to[0] > now[0] ? await beside({ pixels: pixels(...now), from: now, to }) : 'late';
  return { picture: made === 'late' ? image : canvas(made, to), sharp: false, soft: false, missed: by > 1 };
}
/** The last photo that grew. The banner works on the same one twice, with its wall and without. */
let last: { of: Blob; grown: Grown } | null = null;
async function grow(of: Blob, image: Picture, tell?: Tell): Promise<Grown> {
  if (last?.of === of) return last.grown;
  const grown = await roomy(image, ROOMY, tell);
  // One that was large enough is the photo itself, which is put away when the work is done.
  last = grown.picture === image ? null : { of, grown };
  return grown;
}

/** The product in the studio of the shop: straight, in good light, on a wall in its own colour. All of it is worked out in src/lib/studio.ts. */
async function develop(pixels: ImageData, whole: boolean, wall: boolean): Promise<ImageData | null> {
  const side = pixels.width, made = await beside({ pixels: pixels.data.buffer, side, whole, wall });
  return made === 'late' ? null : new ImageData(new Uint8ClampedArray(made), side);
}

/** The product alone, as a photo that looks like all the others of the shop. Without a picture, the note says why. `taken` is how large the photo was before it grew. */
async function clear({ picture: image, sharp }: Grown, taken: { width: number; height: number }, framed: boolean, wall = true, tell?: Tell): Promise<{ picture: HTMLCanvasElement | null; note: string | null }> {
  const short = Math.min(image.width, image.height), sent = await pack(image, short * Math.min(1, TO_CUT / Math.max(image.width, image.height)), 0.92);
  const failed = 'The background could not be taken away just now. Tap Clear background to try again.';
  const res = await atCloudflare('cutout', sent.blob);
  if (!res?.ok) return { picture: null, note: ((await res?.json().catch(() => null)) as { message?: string } | null)?.message ?? failed };
  const cut = await res.blob().then((b) => createImageBitmap(b)).catch(() => null);
  if (!cut) return { picture: null, note: failed };
  try {
    const look = 240 / Math.max(cut.width, cut.height);
    const copy = draw(cut.width * look, cut.height * look, (p) => p.drawImage(cut, 0, 0, p.canvas.width, p.canvas.height)), { width: lw, height: lh } = copy.canvas;
    const subject = findSubject(copy.pen.getImageData(0, 0, lw, lh).data, lw, lh);
    if (!subject) return { picture: null, note: framed ? 'The product cannot be told apart from what is around it. Take it again on something of another colour.' : 'It is not clear which thing in this photo is the product. Tap Frame the item, and show it.' };
    /** The item itself, in the pixels of the photo as it came, and how many it needs for the largest photo of the shop. */
    const wide = subject.width * taken.width, high = subject.height * taken.height, needs = LARGEST * share(wide / high), few = Math.max(wide, high) * 1.05 < SHARP * share(wide / high);
    // One that is small in a large photo grows by itself, with a little of what is around it.
    const room = Math.max(subject.width, subject.height) * 0.05, left = Math.max(0, subject.left - room), top = Math.max(0, subject.top - room), right = Math.min(1, subject.left + subject.width + room), bottom = Math.min(1, subject.top + subject.height + room);
    const [bw, bh] = [(right - left) * image.width, (bottom - top) * image.height], own = image.width === taken.width && growth(wide, high, needs) > 1;
    const part = own ? await roomy(draw(bw, bh, (p) => p.drawImage(image, left * image.width, top * image.height, bw, bh, 0, 0, p.canvas.width, p.canvas.height)).canvas, (needs * Math.max(bw, bh)) / Math.max(wide, high), tell) : null;
    const by = part ? part.picture.width / Math.round(bw) : 1, w = image.width * by, h = image.height * by, drawn = sharp || !!part?.sharp;
    const { side, scale, x, y } = place(subject, w, h);
    // Its colours come from the photo, which has more pixels than what came back from Cloudflare. That one says what belongs to it.
    const { canvas, pen } = draw(side, side, (p) => {
      if (part) p.drawImage(part.picture, x + left * w * scale, y + top * h * scale, (right - left) * w * scale, (bottom - top) * h * scale);
      else p.drawImage(image, x, y, w * scale, h * scale);
      p.globalCompositeOperation = 'destination-in';
      p.drawImage(cut, x, y, w * scale, h * scale);
      p.globalCompositeOperation = 'source-over';
    });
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
        : !few ? null : Math.min(taken.width, taken.height) < SHARP && !framed ? came(Math.min(taken.width, taken.height), drawn)
          : drawn ? 'The product is small in this photo, so it was made larger and sharper. Look at it once: taken from closer it is truer.' : 'The product is small in this photo, so it is a little blurry. Take it from closer.',
    };
  } finally {
    cut.close();
  }
}

/** The product of what lies in the frame, or of the whole photo. */
async function alone(of: Blob, image: Picture, f?: Frame, wall = true, tell?: Tell) {
  if (!f) return clear(await grow(of, image, tell), image, false, wall, tell);
  const { width: w, height: h } = image, part = await createImageBitmap(image, Math.round(f.left * w), Math.round(f.top * h), Math.max(1, Math.round(f.width * w)), Math.max(1, Math.round(f.height * h)));
  try { return await clear(await roomy(part, ROOMY, tell), part, true, wall, tell); } finally { part.close(); }
}

/**
 * Gets a photo ready in both ways. With a frame, only what lies in it can be the product: for a photo with other things in it.
 * `studio` is off only for photos of the shop itself, where the background is what people want to see.
 */
export async function prepare(taken: Blob, { frame, studio = true, tell }: { frame?: Frame; studio?: boolean; tell?: Tell } = {}): Promise<Shot> {
  const { image, file } = await openPhoto(taken);
  try {
    const side = Math.min(image.width, image.height), grown = await grow(taken, image, tell);
    const [original, cut] = await Promise.all([shrink(grown.picture), studio ? alone(taken, image, frame, true, tell) : { picture: null, note: null }]);
    return { source: file, original, clear: cut.picture && await shrink(cut.picture, 0.9), note: cut.note ?? (grown.soft ? SOFT : !cut.picture && side < SHARP ? came(side, grown.sharp) : null) };
  } finally {
    image.close();
  }
}

/** An item without a wall, in one size. Safari cannot write WebP and gives a PNG, which is seen through as well. */
async function alonePacked(picture: Picture): Promise<Version> {
  const canvas = picture instanceof HTMLCanvasElement ? picture : draw(picture.width, picture.height, (p) => p.drawImage(picture, 0, 0)).canvas;
  const photo = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.9));
  if (!photo) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
  return { side: Math.min(canvas.width, canvas.height), photo, copies: [] };
}
/** How high an item without its wall is kept. The banner shows it half as high, and a sharp screen has twice the dots. */
const STANDS = 1400;
/**
 * The item of a photo alone, without any wall and cut to its own size, for the banner of the home page. Without a version, the note says why it did not work.
 * `narrow` is something like a phone, of which three can stand behind each other.
 */
export async function standFree(taken: Blob, frame?: Frame, tell?: Tell): Promise<{ version: Version | null; narrow: boolean; note: string | null }> {
  const { image } = await openPhoto(taken);
  try {
    const { picture, note } = await alone(taken, image, frame, false, tell);
    const box = picture && boxOf(picture.getContext('2d')!.getImageData(0, 0, picture.width, picture.height).data, picture.width);
    if (!picture || !box) return { version: null, narrow: false, note };
    const by = Math.min(1, STANDS / Math.max(box.w, box.h)), { canvas } = draw(box.w * by, box.h * by, (p) => p.drawImage(picture, box.x, box.y, box.w, box.h, 0, 0, p.canvas.width, p.canvas.height));
    return { version: await alonePacked(canvas), narrow: box.w < box.h * 0.62, note };
  } finally {
    image.close();
  }
}

/**
 * A photo the shop has already, once more as sharp as it can be: for those that were added before there was a network for it. One without a wall keeps none, and nothing is taken away from it.
 * Otherwise it says why not: it is fine as it is, or this device cannot do it.
 */
export async function sharper(url: string, free: boolean, tell?: Tell): Promise<Version | 'fine' | 'cannot'> {
  const { image } = await openPhoto(await fetchPhoto(url));
  try {
    const { picture, sharp, missed } = await roomy(image, free ? STANDS : ROOMY, tell);
    return !sharp ? (missed ? 'cannot' : 'fine') : free ? await alonePacked(picture) : await shrink(picture, 0.9);
  } finally {
    image.close();
  }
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
    // The smaller ones first: the name of the large one promises that they are there.
    if (v.copies.length) {
      const whole = await createImageBitmap(v.photo);
      try { await Promise.all(v.copies.map(async (side) => put((await pack(whole, side, 0.88, true)).blob, `?name=${id}-${side}w`))); } finally { whole.close(); }
    }
    return put(v.photo, `?name=${id}${v.copies.length ? `-${v.side}w${v.copies.length > 1 ? 'm' : ''}` : '-'}s`);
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
