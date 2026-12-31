import { cleanEdges } from '~/lib/cutout';
import { studio } from '~/lib/studio';

/** Makes a photo of the shop out of a product without its background. It runs beside the page, because a phone needs a second or two for it. */
self.onmessage = ({ data: { pixels, side, whole, wall } }: MessageEvent<{ pixels: ArrayBuffer; side: number; whole: boolean; wall: boolean }>) => {
  const p = new Uint8ClampedArray(pixels);
  cleanEdges(p, side, side);
  const done = studio(p, side, whole, wall).buffer as ArrayBuffer;
  (self as unknown as Worker).postMessage(done, [done]);
};
