import type { Where } from '~/lib/sharp';
import { draw, open } from './sharp-net';

/** First it gets ready, then it is given a photo, and then one piece of it after the other. */
export type Ask = { chip: boolean } | { pixels: ArrayBuffer; w: number; h: number; k: 2 | 4 } | Where;
let photo: { p: Uint8ClampedArray; w: number; h: number; k: 2 | 4 } | null = null;
onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    if ('chip' in data) postMessage(await open(data.chip));
    else if ('pixels' in data) photo = { p: new Uint8ClampedArray(data.pixels), w: data.w, h: data.h, k: data.k };
    else { const made = await draw(photo!.p, photo!.w, photo!.h, data, photo!.k); postMessage(made, { transfer: [made.rgb.buffer as ArrayBuffer] }); }
  } catch (error) { console.warn('sharp', String(error)); postMessage(false); }
};
