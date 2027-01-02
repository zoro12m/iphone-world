import { cutFromScene, cutFromWall, decide, held, wallOf, type Cut, type Wall } from '~/lib/backdrop';
import { cleanEdges, findSubject, LARGEST, place, share, type Frame, type Subject } from '~/lib/cutout';
import { crisp, detail, enlarge, growth, LOOSE, ROOMY, trueTo } from '~/lib/enlarge';
import { HEAVIEST, MIDDLE, SMALL } from '~/lib/photo-size';
import { joined, pieces, worth, type Piece, type Where } from '~/lib/sharp';
import { boxOf, studio } from '~/lib/studio';

/**
 * Everything a photo goes through before it is in the shop, from the picture a phone took to the files that are sent. It runs beside the page (studio.worker.ts), so the desk never stands
 * still. Two things take long, and go on at the same time: Cloudflare says what the item is, and the network in sharp-net.ts draws what a small photo is missing, only where there is something to see.
 */
export type Order = { image: ImageBitmap } & (
  /** A photo for the shop. `studio` is off only for photos of the shop itself. With a `frame` only what lies in it can be the product. `free` makes one without any wall as well, for the banner, or makes only that. */
  | { make: 'photo'; studio: boolean; frame?: Frame; free?: 'too' | 'only' }
  /** One that only has to become as sharp as it can be. A `free` one has no wall. */
  | { make: 'sharper'; free: boolean });
/** What only the page can do. */
export interface Page {
  /** The photo with nothing behind the item, or in words why that did not work. */
  cut(photo: Blob): Promise<Blob | string>;
  /** Pieces of a photo, `k` times as large. Null when this device cannot do it. */
  draw(pixels: ArrayBuffer, w: number, h: number, k: 2 | 4, where: Where[]): Promise<Piece[] | null>;
  /** How far it is, for whoever waits. */
  tell(says: string): void;
  /** A first look at the photo, long before it is done. */
  show(photo: Blob): void;
}
/** One file of a photo: its short side, and the smaller ones that belong to it. */
export interface Packed { side: number; photo: Blob; copies: { side: number; photo: Blob }[] }
/** `whole` is the photo with its background, made only when there is no `clear` one. `missed` says that it should have become sharper, and this device could not do it. */
export interface Made { clear: Packed | null; whole: Packed | null; free: Packed | null; narrow: boolean; note: string | null; sharp: boolean; missed: boolean }

/** Every photo ends up in the same high resolution. One that came with less than this is looked at once more by whoever adds it. No photo is refused for its size. */
const SHARP = 500;
/** What the desk says about a small photo: when it was made `sharp`, and when that did not work. */
const came = (side: number, sharp: boolean) => sharp ? `This photo came small (${side} pixels), so it was made larger and sharper. Look at it once: a larger photo is always truer.`
  : `This photo is small (${side} pixels), so it looks a little soft up close. You can use it, and change it when you have a larger one.`;
/** Of one that has many pixels, and is soft all the same. */
const SOFT = 'This photo was a little soft, so it was made sharper. Look at it once: one that was sharp from the start is always truer.';
/** How large a photo is looked at to find out what the item is, and how large it goes to Cloudflare at most: it looks at no more than that. */
const LOOK = 1000, SENT = 1100;
/**
 * How much room is put around a photo before Cloudflare looks at it, as a part of its longer side. An item that fills its photo to the edge loses a piece there, and with room around it nothing:
 * of an orange iPhone the camera was gone, and is whole with this. The second one is for when nobody can be sure after the first.
 */
const ROOMS = [0.16, 0.35];
/** How high an item without its wall is kept. The banner shows it half as high, and a sharp screen has twice the dots. */
const STANDS = 1400;
/** How large the photo is that a soft one is held against. More is too much for the memory of a phone. */
const WHOLE = 1200;
/**
 * How large a finished photo may be as a JPEG, in bytes for each pixel: 320 KB for the largest one, and 140 KB for the one a phone gets. Apple's devices write "0.9" far finer than others do,
 * about four times as large as the same photo in WebP, and every customer would wait for that.
 */
const PER_PIXEL = 0.08;

type Canvas = OffscreenCanvas | HTMLCanvasElement;
type Pen = OffscreenCanvasRenderingContext2D;
type Picture = ImageBitmap | Canvas;
/** A part of a picture, in parts of its width and height. */
interface Part { left: number; top: number; right: number; bottom: number }

function draw(width: number, height: number, how: (pen: Pen) => void): { canvas: Canvas; pen: Pen } {
  const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
  const canvas: Canvas = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pen = canvas.getContext('2d', { willReadFrequently: true }) as Pen;
  pen.imageSmoothingQuality = 'high';
  how(pen);
  return { canvas, pen };
}
const pixelsOf = (image: Picture, w: number, h: number) => draw(w, h, (p) => p.drawImage(image, 0, 0, w, h)).pen.getImageData(0, 0, w, h).data;
const canvasOf = (pixels: Uint8ClampedArray, w: number, h: number) => draw(w, h, (p) => p.putImageData(new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, w), 0, 0)).canvas;
const file = (canvas: Canvas, type: string, quality: number) => 'convertToBlob' in canvas ? canvas.convertToBlob({ type, quality }) : new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
const failed = () => new Error('That photo could not be prepared. Try another one.');

/** Draws a picture so that its short side has `side` pixels, and packs it as small as this browser can. */
async function pack(image: Picture, side: number, quality: number): Promise<Blob> {
  const scale = side / Math.min(image.width, image.height), { canvas, pen } = draw(image.width * scale, image.height * scale, (p) => p.drawImage(image, 0, 0, p.canvas.width, p.canvas.height)), { width: w, height: h } = canvas;
  // A browser that makes a photo smaller takes some of its bite. What the shop shows gets it back.
  if (scale < 0.95) { const all = pen.getImageData(0, 0, w, h); crisp(all.data, w, h); pen.putImageData(all, 0, 0); }
  let blob = await file(canvas, 'image/webp', quality);
  // A table full of crumbs or a carpet can be too heavy to send.
  for (let q = quality - 0.12; blob?.type === 'image/webp' && blob.size > HEAVIEST && q > 0.3; q -= 0.12) blob = await file(canvas, 'image/webp', q);
  if (blob?.type !== 'image/webp') {
    // Safari cannot write WebP. It says nothing and gives a PNG, more than ten times as large. A JPEG has no see-through parts, so white goes behind it.
    pen.globalCompositeOperation = 'destination-over';
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, w, h);
    blob = await file(canvas, 'image/jpeg', quality);
    for (let q = quality - 0.08; blob && q > 0.45 && blob.size > w * h * PER_PIXEL; q -= 0.08) blob = await file(canvas, 'image/jpeg', q);
    for (let q = Math.min(quality, 0.76); blob && blob.size > HEAVIEST && q > 0.3; q -= 0.12) blob = await file(canvas, 'image/jpeg', q);
  }
  if (!blob) throw failed();
  return blob;
}
/** A photo for the shop, with the smaller ones for lists and for phones, only where they save something. */
async function packed(image: Picture, quality: number): Promise<Packed> {
  const short = Math.min(image.width, image.height), side = Math.round(short * Math.min(1, ROOMY / Math.max(image.width, image.height))), photo = await pack(image, side, quality), copies: Packed['copies'] = [];
  for (const n of [SMALL, MIDDLE]) if (side > n * 1.15) copies.push({ side: n, photo: await pack(image, n, 0.88) });
  return { side, photo, copies };
}
/** An item without a wall, in one size. Safari cannot write WebP and gives a PNG, which is seen through as well. */
async function packedFree(canvas: Canvas): Promise<Packed> {
  const photo = await file(canvas, 'image/webp', 0.9);
  if (!photo) throw failed();
  return { side: Math.min(canvas.width, canvas.height), photo, copies: [] };
}

/** A picture as large as the shop wants it. `sharp` when the network drew what was missing, `soft` when it had many pixels but little to see on them, and `missed` when it needed the network and did not get it. */
interface Grown { picture: Picture; sharp: boolean; soft: boolean; missed: boolean }
/**
 * A picture in high resolution: src/lib/enlarge.ts. One that is small, or large but soft, is drawn anew from what there really is to see on it. Any other one comes back as it is.
 * `only` says where the item is, when that is known: what is behind it does not have to become sharper.
 */
async function roomy(image: Picture, long: number, page: Page, only?: (part: Part) => boolean): Promise<Grown> {
  const sized = (w: number, h: number, by: number): [number, number] => [Math.round(w * by), Math.round(h * by)];
  const now = sized(image.width, image.height, Math.min(1, long / Math.max(image.width, image.height))), part = detail(pixelsOf(image, ...now), ...now), from = sized(...now, part), by = growth(...from, long);
  if (by > 1) {
    const [w, h] = from, to = sized(w, h, by), k = by > 2 ? 4 : 2, p = pixelsOf(image, w, h);
    const where = pieces(w, h).filter((x) => worth(p, w, h, x) && (!only || only({ left: x.left / w, top: x.top / h, right: (x.left + x.wide) / w, bottom: (x.top + x.high) / h })));
    const all = where.length ? await page.draw(p.slice().buffer, w, h, k, where) : [];
    if (all?.length) {
      const drawn = joined(all, k, w, h, ...to, pixelsOf(image, ...to));
      // What is seen through lay on white for the network. How solid it is comes from the photo.
      const clear = p.some((n, i) => i % 4 === 3 && n < 255), size = sized(...now, Math.min(1, WHOLE / Math.max(...now))), more = size[0] > w, flat = clear && more ? p.slice() : p;
      if (flat !== p) for (let i = 0; i < flat.length; i += 4) { for (let c = 0; c < 3; c++) flat[i + c] = (flat[i + c] * flat[i + 3]) / 255 + 255 - flat[i + 3]; flat[i + 3] = 255; }
      const first = trueTo(drawn, ...to, flat, w, h);
      // A soft one is also held against all of it, so no faint mark on a phone gets lost.
      return { picture: canvasOf(more ? trueTo(first, ...to, pixelsOf(image, ...size), ...size, LOOSE) : first, ...to), sharp: true, soft: part < 1, missed: false };
    }
    if (all) return { picture: canvasOf(enlarge(p, w, h, ...to), ...to), sharp: false, soft: false, missed: false };
  }
  const to = sized(...now, growth(...now, long));
  return { picture: to[0] > now[0] ? canvasOf(enlarge(pixelsOf(image, ...now), ...now, ...to), ...to) : image, sharp: false, soft: false, missed: by > 1 };
}

/** What Cloudflare thinks of each pixel of a photo that is looked at in `w` by `h`. It gets the photo in the middle of a square with room around it, in the colour the photo has at its edge. */
async function ask(image: Picture, p: Uint8ClampedArray, w: number, h: number, room: number, page: Page, sent: () => void): Promise<Uint8Array | string> {
  const by = Math.min(1, SENT / Math.max(image.width, image.height)), iw = Math.round(image.width * by), ih = Math.round(image.height * by), side = Math.round(Math.max(iw, ih) * (1 + 2 * room)), x = Math.round((side - iw) / 2), y = Math.round((side - ih) / 2);
  const edge: number[][] = [[], [], []];
  for (let i = 0; i < w * h; i += i % w === 0 && i >= w && i < w * (h - 1) ? w - 1 : 1) for (let c = 0; c < 3; c++) edge[c].push(p[i * 4 + c]);
  const middle = edge.map((list) => list.sort((a, b) => a - b)[list.length >> 1]);
  const { canvas } = draw(side, side, (pen) => { pen.fillStyle = `rgb(${middle.join()})`; pen.fillRect(0, 0, side, side); pen.drawImage(image, x, y, iw, ih); });
  const photo = await file(canvas, 'image/jpeg', 0.92), asked = photo && page.cut(photo);
  sent();
  const cut = await asked;
  if (!cut || typeof cut === 'string') return cut || 'The background could not be taken away just now. Tap Clear background to try again.';
  const back = await createImageBitmap(cut), k = back.width / side, seen = draw(w, h, (pen) => pen.drawImage(back, x * k, y * k, iw * k, ih * k, 0, 0, w, h)).pen.getImageData(0, 0, w, h).data, says = new Uint8Array(w * h);
  back.close();
  for (let i = 0; i < says.length; i++) says[i] = seen[i * 4 + 3];
  return says;
}

interface Found { /** As large as the photo was looked at: how solid each pixel is. */ mask: Canvas; subject: Subject }
/** Finds the item in a photo. What is not certain is no answer: then the photo keeps its background, and the note says why. An item never loses a piece. */
async function find(image: Picture, look: Look, framed: boolean, page: Page, sent: () => void): Promise<Found | string> {
  const { p, w, h, wall, free } = look;
  const unclear = framed || wall ? 'The product cannot be told apart from what is around it, so the background stays. Take it again on something of another colour.' : 'It is not clear which thing in this photo is the product. Tap Frame the item, and show it.';
  let why = unclear, before: Cut | null = null;
  for (const room of ROOMS) {
    const says = free ?? await ask(image, p, w, h, room, page, sent);
    if (typeof says === 'string') { why = room === ROOMS[0] ? says : unclear; break; }
    const now: Cut = free ? { solid: free, sure: room === ROOMS[0], vague: false } : wall ? cutFromWall(p, w, h, wall, says) : cutFromScene(p, w, h, says), cut = decide(now, before, w, h);
    if (!cut) { before = now.vague ? null : now; continue; }
    if (!free && !wall && held(p, cut.solid, w, h)) return 'It looks as if a hand hides a part of it, so the background stays. Lay it down and take it again.';
    const mask = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < cut.solid.length; i++) mask[i * 4 + 3] = cut.solid[i];
    const canvas = canvasOf(mask, w, h), by = 240 / Math.max(w, h), lw = Math.max(1, Math.round(w * by)), lh = Math.max(1, Math.round(h * by)), subject = findSubject(pixelsOf(canvas, lw, lh), lw, lh);
    if (!subject) continue;
    if (subject.loose.includes(1)) {
      const loose = new Uint8ClampedArray(lw * lh * 4), pen = canvas.getContext('2d') as Pen;
      subject.loose.forEach((on, i) => { loose[i * 4 + 3] = on * 255; });
      pen.globalCompositeOperation = 'destination-out';
      pen.drawImage(canvasOf(loose, lw, lh), 0, 0, w, h);
    }
    return { mask: canvas, subject };
  }
  return why;
}

/** A photo in the size it is looked at, and the plain wall behind what it shows, when there is one. */
interface Look { p: Uint8ClampedArray; w: number; h: number; wall: Wall | null; /** How solid each pixel is, when somebody has taken the background away before: then nobody has to be asked. */ free: Uint8Array | null }
function lookAt(image: Picture, page: Page): Look {
  const by = LOOK / Math.max(image.width, image.height), w = Math.max(1, Math.round(image.width * by)), h = Math.max(1, Math.round(image.height * by)), { canvas, pen } = draw(w, h, (p) => p.drawImage(image, 0, 0, w, h));
  const solid = new Uint8Array(w * h), own = pen.getImageData(0, 0, w, h).data;
  let none = 0;
  for (let i = 0; i < solid.length; i++) { solid[i] = own[i * 4 + 3]; if (solid[i] < 20) none++; }
  pen.globalCompositeOperation = 'destination-over';
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, w, h);
  const p = pen.getImageData(0, 0, w, h).data, free = none > w * h * 0.03 ? solid : null;
  // Something to see at once, while everything else goes on.
  void file(canvas, 'image/jpeg', 0.7).then((photo) => photo && page.show(photo));
  return { p, w, h, wall: wallOf(p, w, h), free };
}
/** Where the item has to be, before anybody has said so: everything that is not the wall. */
function roughly({ p, w, h, wall }: Look): Part | null {
  if (!wall) return null;
  const columns = new Int32Array(w), rows = new Int32Array(h), { curve } = wall, far = wall.noise * 3 + 10;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, u = x / w, v = y / h;
    for (let c = 0; c < 3; c++) { const [a, b, d, e, f, g] = curve[c]; if (Math.abs(p[i + c] - (a + b * u + d * v + e * u * u + f * v * v + g * u * v)) > far) { columns[x]++; rows[y]++; break; } }
  }
  const some = (list: Int32Array, all: number): [number, number] => { const least = Math.max(2, all * 0.004); return [list.findIndex((n) => n > least) / list.length, (list.findLastIndex((n) => n > least) + 1) / list.length]; };
  const [left, right] = some(columns, h), [top, bottom] = some(rows, w);
  return right > left && bottom > top ? { left, top, right, bottom } : null;
}
/** A little of what is around it as well, and all of the photo when that is nearly the same. */
function withRoom(b: Part, image: Picture): Part {
  const wide = (b.right - b.left) * image.width, high = (b.bottom - b.top) * image.height, room = Math.max(wide, high) * 0.05, x = room / image.width, y = room / image.height;
  // It ends between two pixels, so none of them is mixed with the next one, and the photo stays as sharp as it is.
  const at = (n: number, all: number, to: (n: number) => number) => Math.min(1, Math.max(0, to(n * all) / all)), part = { left: at(b.left - x, image.width, Math.floor), top: at(b.top - y, image.height, Math.floor), right: at(b.right + x, image.width, Math.ceil), bottom: at(b.bottom + y, image.height, Math.ceil) };
  return (part.right - part.left) * (part.bottom - part.top) > 0.85 ? { left: 0, top: 0, right: 1, bottom: 1 } : part;
}

/** A part of the photo in high resolution, and where it lies. */
interface Near extends Grown { part: Part }
/** The part of a photo that holds the item, so large that the item fills the largest photo of the shop. */
async function closer(image: Picture, b: Part, page: Page, only?: (part: Part) => boolean): Promise<Near> {
  const part = withRoom(b, image), all = part.right - part.left === 1 && part.bottom - part.top === 1, w = (part.right - part.left) * image.width, h = (part.bottom - part.top) * image.height;
  const wide = (b.right - b.left) * image.width, high = (b.bottom - b.top) * image.height, long = Math.min(LARGEST * 1.4, (LARGEST * share(wide / high) * Math.max(w, h)) / Math.max(wide, high));
  const own = all ? image : draw(w, h, (p) => p.drawImage(image, part.left * image.width, part.top * image.height, w, h, 0, 0, p.canvas.width, p.canvas.height)).canvas;
  return { ...await roomy(own, long, page, only && ((x) => only({ left: part.left + x.left * (part.right - part.left), top: part.top + x.top * (part.bottom - part.top), right: part.left + x.right * (part.right - part.left), bottom: part.top + x.bottom * (part.bottom - part.top) }))), part };
}

/** How much larger than in the photo an item can be in the shop. */
const grows = (image: Picture, b: Part) => { const wide = (b.right - b.left) * image.width, high = (b.bottom - b.top) * image.height; return (LARGEST * share(wide / high)) / Math.max(wide, high); };
/** Whether the part that was made ready before anybody knew where the item is can be used: it holds all of the item, and is as large as the item needs it. A crumb far away from it makes that part too large. */
const serves = ({ part, picture }: Near, image: Picture, item: Part) => {
  const little = 0.003, by = picture.width / ((part.right - part.left) * image.width), could = grows(image, item);
  return part.left <= item.left + little && part.top <= item.top + little && part.right >= item.right - little && part.bottom >= item.bottom - little && !(could >= 1.25 && Math.min(4, could) > by * 1.25);
};

/** The whole photo, with the part that is in high resolution already on it. What is around it is only a wall, and nobody looks at that closely. */
function around(image: Picture, near: Near): Grown {
  const { part, picture } = near, by = Math.min(ROOMY / Math.max(image.width, image.height), picture.width / ((part.right - part.left) * image.width)), w = image.width * by, h = image.height * by;
  return { ...near, picture: draw(w, h, (p) => { p.drawImage(image, 0, 0, w, h); p.drawImage(picture, part.left * w, part.top * h, (part.right - part.left) * w, (part.bottom - part.top) * h); }).canvas };
}

/** The item in the studio of the shop: straight, in good light, on a wall in its own colour, or without one. All of it is worked out in src/lib/studio.ts. */
function develop(image: Picture, { mask, subject }: Found, near: Near | null, wall: boolean, most = LARGEST): Canvas {
  const by = near ? near.picture.width / ((near.part.right - near.part.left) * image.width) : 1, w = image.width * by, h = image.height * by, { side, scale, x, y } = place(subject, w, h, most);
  const { canvas, pen } = draw(side, side, (p) => {
    if (near) p.drawImage(near.picture, x + near.part.left * w * scale, y + near.part.top * h * scale, (near.part.right - near.part.left) * w * scale, (near.part.bottom - near.part.top) * h * scale);
    else p.drawImage(image, x, y, w * scale, h * scale);
    // Its colours come from the photo. The mask only says what belongs to it.
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(mask, x, y, w * scale, h * scale);
    p.globalCompositeOperation = 'source-over';
  });
  const all = pen.getImageData(0, 0, side, side);
  cleanEdges(all.data, side, side);
  const out = studio(all.data, side, !subject.cutOff, wall);
  crisp(out, side, side);
  return canvasOf(out, side, side);
}

async function photo(image: ImageBitmap, { studio: on, frame, free }: Extract<Order, { make: 'photo' }>, page: Page): Promise<Made> {
  const none: Made = { clear: null, whole: null, free: null, narrow: false, note: null, sharp: false, missed: false }, side = Math.min(image.width, image.height);
  const whole = async (near: Near | null = null): Promise<Made> => { const grown = near && !frame ? around(image, near) : await roomy(image, ROOMY, page); return { ...none, whole: await packed(grown.picture, 0.84), note: grown.soft ? SOFT : side < SHARP ? came(side, grown.sharp) : null, sharp: grown.sharp, missed: grown.missed }; };
  if (!on) { lookAt(image, page); return whole(); }
  const of: Picture = frame ? draw(frame.width * image.width, frame.height * image.height, (p) => p.drawImage(image, frame.left * image.width, frame.top * image.height, p.canvas.width, p.canvas.height, 0, 0, p.canvas.width, p.canvas.height)).canvas : image;
  // In front of a plain wall it is clear where the item is, so it becomes sharper while Cloudflare looks at it.
  const look = lookAt(of, page), rough = roughly(look);
  let done = false, sent = () => {};
  const gone = new Promise<void>((yes) => { sent = yes; }), asked = find(of, look, Boolean(frame), page, sent).finally(sent), early = rough && gone.then(() => closer(of, rough, page)).then((near) => { done = true; return near; });
  early?.catch(() => {});
  const found = await asked;
  if (typeof found === 'string') { const near = await early; return frame || free === 'only' ? { ...none, note: found } : { ...await whole(near), note: found }; }
  const { subject, mask } = found, item: Part = { left: subject.left, top: subject.top, right: subject.left + subject.width, bottom: subject.top + subject.height };
  if (!done && free !== 'only') page.show(await pack(develop(of, found, null, true, 900), 900, 0.8));
  const covers = (b: Part) => { const s = draw(8, 8, (p) => p.drawImage(mask, b.left * mask.width, b.top * mask.height, Math.max(1, (b.right - b.left) * mask.width), Math.max(1, (b.bottom - b.top) * mask.height), 0, 0, 8, 8)).pen.getImageData(0, 0, 8, 8).data; for (let i = 3; i < s.length; i += 4) if (s[i] > 2) return true; return false; };
  let near = await (early ?? closer(of, item, page, covers));
  if (early && !serves(near, of, item)) near = await closer(of, item, page, covers);
  const wide = subject.width * of.width, high = subject.height * of.height, few = Math.max(wide, high) * 1.05 < SHARP * share(wide / high), short = Math.min(of.width, of.height);
  const note = subject.cutOff ? frame ? 'This ends in a straight line, where your frame ends. Make the frame a little larger.' : 'This ends in a straight line, where the photo ends. Take it again with some space around the product, or tap Frame the item if something else is in it.'
    : !few ? near.soft ? SOFT : null : short < SHARP && !frame ? came(short, near.sharp)
      : near.sharp ? 'The product is small in this photo, so it was made larger and sharper. Look at it once: taken from closer it is truer.' : 'The product is small in this photo, so it is a little blurry. Take it from closer.';
  const made: Made = { ...none, note, sharp: near.sharp, missed: near.missed, clear: free === 'only' ? null : await packed(develop(of, found, near, true), 0.9) };
  if (!free) return made;
  const alone = develop(of, found, near, false), box = boxOf((alone.getContext('2d') as Pen).getImageData(0, 0, alone.width, alone.height).data, alone.width);
  if (!box) return made;
  const by = Math.min(1, STANDS / Math.max(box.w, box.h));
  return { ...made, free: await packedFree(draw(box.w * by, box.h * by, (p) => p.drawImage(alone, box.x, box.y, box.w, box.h, 0, 0, p.canvas.width, p.canvas.height)).canvas), narrow: box.w < box.h * 0.62 };
}

/** Does what was asked for. The photo is put away when it is done. */
export async function work(order: Order, page: Page): Promise<Made> {
  const { image } = order;
  try {
    if (order.make === 'photo') return await photo(image, order, page);
    const { picture, sharp, missed } = await roomy(image, order.free ? STANDS : ROOMY, page), none = { clear: null, whole: null, free: null, narrow: false, note: null, sharp, missed };
    return !sharp ? none : order.free ? { ...none, free: await packedFree(picture as Canvas) } : { ...none, whole: await packed(picture, 0.9) };
  } finally { image.close(); }
}
