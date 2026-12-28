import libheif from 'libheif-js/libheif-wasm/libheif.js';
import wasm from 'libheif-js/libheif-wasm/libheif.wasm?url';

/**
 * Opens the photos a browser cannot. Samsung phones and iPhones can save the photos of their camera as HEIC, which Chrome does not know. The reader is
 * libheif (LGPL 3, unchanged: public/licences/libheif.txt). It runs beside the page, so the desk never stands still, and its memory is free again
 * when the photo is open. A photo of 200 megapixels would need more than a gigabyte at once, so it is read tile by tile.
 */
/** As many pixels as a photo keeps. The shop shows 1600 by 1600 at most, and a frame around a small item still leaves enough. */
const MOST = 16_000_000;
const RGB = 1, RGBA = 11, INTERLEAVED = 10;

async function heic(file: Blob): Promise<OffscreenCanvas> {
  const [code, bytes] = await Promise.all([fetch(wasm).then((r) => { if (!r.ok) throw new Error('The reader did not load'); return r.arrayBuffer(); }), file.arrayBuffer()]);
  const h = libheif({ wasmBinary: code }), error = h._malloc(12), box = h._malloc(128);
  // The memory grows while it reads, and then it lies somewhere else. So it is looked up each time.
  const number = (at: number) => new DataView(h.HEAPU8.buffer).getInt32(at, true);
  const check = () => { if (number(error)) throw new Error(`HEIC ${number(error)}.${number(error + 4)}`); };

  const all = h._heif_context_alloc(), from = h._malloc(bytes.byteLength);
  h.HEAPU8.set(new Uint8Array(bytes), from);
  h._heif_context_read_from_memory_without_copy(error, all, from, bytes.byteLength, 0);
  check();
  h._heif_context_get_primary_image_handle(error, all, box);
  check();
  const photo = number(box);
  h._heif_image_handle_get_image_tiling(error, photo, 1, box);
  check();
  const [, columns, rows, tileWidth, tileHeight, width, height, above, before] = Array.from({ length: 9 }, (_, i) => number(box + i * 4));
  /** How far the first tile sticks out on a photo that was turned. libheif 1.23 gives what is left of the last tile instead of what is missing from it. */
  const out = (given: number, tiles: number, tile: number, whole: number) => (given === whole % tile ? tiles * tile - whole : given) || 0;
  const left = out(before, columns, tileWidth, width), top = out(above, rows, tileHeight, height);

  let step = 1;
  while ((width * height) / step ** 2 > MOST) step++;
  const w = Math.floor(width / step), high = Math.floor(height / step), picture = new ImageData(w, high), to = picture.data;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      h._heif_image_handle_decode_image_tile(error, photo, box, RGB, RGBA, 0, column, row);
      check();
      const tile = number(box), plane = h._heif_image_get_plane_readonly(tile, INTERLEAVED, box), line = number(box), pixels: Uint8Array = h.HEAPU8;
      const tw = h._heif_image_get_width(tile, INTERLEAVED), th = h._heif_image_get_height(tile, INTERLEAVED), x0 = column * tileWidth - left, y0 = row * tileHeight - top;
      // Each pixel of the smaller photo is the middle of the ones it stands for.
      for (let y = Math.max(0, Math.ceil(y0 / step)); y < high && y * step < y0 + th; y++) {
        for (let x = Math.max(0, Math.ceil(x0 / step)); x < w && x * step < x0 + tw; x++) {
          const sx = x * step - x0, sy = y * step - y0, ex = Math.min(sx + step, tw), ey = Math.min(sy + step, th), n = (ex - sx) * (ey - sy), at = (y * w + x) * 4;
          let r = 0, g = 0, b = 0;
          for (let j = sy; j < ey; j++) for (let i = sx, p = plane + j * line + sx * 4; i < ex; i++, p += 4) { r += pixels[p]; g += pixels[p + 1]; b += pixels[p + 2]; }
          to[at] = r / n; to[at + 1] = g / n; to[at + 2] = b / n; to[at + 3] = 255;
        }
      }
      h._heif_image_release(tile);
    }
  }
  const canvas = new OffscreenCanvas(w, high);
  canvas.getContext('2d')!.putImageData(picture, 0, 0);
  return canvas;
}

/** A photo of a kind the browser knows, but too large for it to open whole. Its own reader can open a JPEG at a half, a quarter or an eighth. */
async function large(file: Blob): Promise<OffscreenCanvas> {
  const reader = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type || 'image/jpeg', desiredWidth: 4096, desiredHeight: 4096 }), { image } = await reader.decode();
  const scale = Math.min(1, Math.sqrt(MOST / (image.displayWidth * image.displayHeight)));
  const canvas = new OffscreenCanvas(Math.round(image.displayWidth * scale), Math.round(image.displayHeight * scale)), pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  reader.close();
  return canvas;
}

/** Answers with the photo as a JPEG, which every part of the desk can open again. */
onmessage = async ({ data: file }: MessageEvent<Blob>) => {
  try {
    // HEIC, HEIF and AVIF all start with their own length and then "ftyp".
    const canvas = await (await file.slice(4, 8).text() === 'ftyp' ? heic(file) : large(file));
    postMessage(await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.95 }));
  } catch (error) {
    postMessage(String(error));
  }
};
