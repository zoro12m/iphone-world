import poppins from '~/fonts/poppins-700.woff2?url';
import inter from '~/fonts/inter.woff2?url';
import { logo } from '~/config/logo';
import { place } from '~/config/shop';
import { isCut } from '~/lib/photo-size';
import type { postLines } from '~/lib/post';
import { fetchPhoto } from './photos';

/** The two shapes people post in, in the size Instagram keeps: a post of 4 to 5, and a story as tall as a phone. */
export const shapes = { post: [1080, 1350], story: [1080, 1920] } as const;
export type Shape = keyof typeof shapes;
const ink = '#141512', soft = '#5b5e55', lime = '#a7ca28', paper = '#f6f7f2';

let letters: Promise<unknown> | undefined;
/** The letters of the shop. The desk has others, so they are fetched when the first picture is made. */
const ready = () => (letters ??= Promise.all([new FontFace('Shop Head', `url(${poppins})`).load(), new FontFace('Shop Text', `url(${inter})`, { weight: '100 900' }).load()]).then((all) => all.forEach((f) => document.fonts.add(f))).catch(() => { letters = undefined; }));

/** Breaks a text into lines that fit, and ends the last one with dots when there was more. */
function lines(pen: CanvasRenderingContext2D, text: string, width: number, most: number): string[] {
  const out: string[] = [];
  for (const word of text.split(' ')) {
    const last = out.at(-1);
    if (last !== undefined && pen.measureText(`${last} ${word}`).width <= width) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  const shown = out.slice(0, most);
  let end = shown.at(-1) ?? '';
  const cut = out.length > most;
  while (end && pen.measureText(cut ? `${end}…` : end).width > width) end = end.slice(0, -1);
  if (shown.length) shown[shown.length - 1] = cut || end !== shown.at(-1) ? `${end.trimEnd()}…` : end;
  return shown;
}

/** One picture of a product for Instagram, WhatsApp or a print: the photo, what it is, and what it costs. Nothing lies on the photo. */
export async function makePost(photo: string, what: ReturnType<typeof postLines>, shape: Shape, priced: boolean): Promise<Blob> {
  const [image] = await Promise.all([fetchPhoto(photo).then((b) => createImageBitmap(b)), ready()]);
  const [w, h] = shapes[shape], canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = canvas.getContext('2d')!;
  try {
    pen.imageSmoothingQuality = 'high';
    pen.fillStyle = paper;
    pen.fillRect(0, 0, w, h);
    // Photos of the shop are square, so their place is as well: nothing of the phone is cut off.
    const side = 96, top = shape === 'story' ? 290 : 64, box = w - side * 2, tall = box;
    pen.save();
    pen.beginPath();
    pen.roundRect(side, top, box, tall, 48);
    pen.fillStyle = '#fff';
    pen.fill();
    pen.clip();
    // A photo with a wall fills its place. An item without one stands in it, whole.
    const whole = isCut(photo), by = whole ? Math.min((box - 120) / image.width, (tall - 120) / image.height) : Math.max(box / image.width, tall / image.height);
    pen.drawImage(image, side + (box - image.width * by) / 2, top + (tall - image.height * by) / 2, image.width * by, image.height * by);
    pen.restore();

    pen.textBaseline = 'alphabetic';
    let y = top + tall + 84;
    pen.fillStyle = ink;
    pen.font = "700 64px 'Shop Head', sans-serif";
    const name = lines(pen, what.name, box, 2);
    for (const line of name) { pen.fillText(line, side, y); y += 74; }
    pen.font = "500 36px 'Shop Text', sans-serif";
    pen.fillStyle = soft;
    const range = [what.state === 'New' ? '' : what.state, what.range].filter(Boolean).join(', ');
    for (const line of range ? lines(pen, range, box, name.length > 1 ? 1 : 2) : []) { pen.fillText(line, side, y - 16); y += 48; }

    const foot = h - (shape === 'story' ? 270 : 76);
    // The curve of the logo, where there is room for it: never through a word.
    if (y < foot - 130) {
      pen.strokeStyle = lime;
      pen.lineWidth = 5;
      pen.beginPath();
      pen.moveTo(w * 0.44, h + 20);
      pen.bezierCurveTo(w * 0.5, foot - 30, w * 0.66, foot - 150, w + 60, foot - 150);
      pen.stroke();
    }
    if (priced) {
      pen.font = "700 80px 'Shop Head', sans-serif";
      pen.fillStyle = ink;
      pen.fillText(what.price, side, foot);
      if (what.was) {
        const from = side + pen.measureText(what.price).width + 24;
        pen.font = "500 38px 'Shop Text', sans-serif";
        pen.fillStyle = soft;
        pen.fillText(what.was, from, foot);
        pen.fillRect(from - 4, foot - 15, pen.measureText(what.was).width + 8, 4);
      }
    }
    // The logo at the right, and where the shop is under it.
    const wide = 230, scale = wide / 874;
    pen.save();
    pen.translate(w - side - wide, foot - 92);
    pen.scale(scale, scale);
    pen.fillStyle = ink;
    pen.fill(new Path2D(logo.letters), 'evenodd');
    pen.fill(new Path2D(logo.body));
    pen.fillStyle = lime;
    pen.fill(new Path2D(logo.crescent));
    pen.fill(new Path2D(logo.leaf));
    pen.strokeStyle = ink;
    pen.lineWidth = 8.6;
    pen.lineJoin = 'round';
    pen.stroke(new Path2D(logo.world));
    pen.restore();
    pen.font = "500 28px 'Shop Text', sans-serif";
    pen.fillStyle = soft;
    pen.textAlign = 'right';
    pen.fillText(`${place.city}, ${place.country}`, w - side, foot + 24);
    return await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.92));
  } finally {
    image.close();
  }
}
