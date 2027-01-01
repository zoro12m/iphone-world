import { cleanEdges } from '~/lib/cutout';
import { enlarge } from '~/lib/enlarge';
import { studio } from '~/lib/studio';

/** What a photo needs: to become larger, or to become a photo of the shop once its background is gone. */
export type Job = { pixels: ArrayBuffer } & ({ from: [number, number]; to: [number, number] } | { side: number; whole: boolean; wall: boolean });

/** It runs beside the page, because a phone needs a second or two for it. */
self.onmessage = ({ data: job }: MessageEvent<Job>) => {
  const p = new Uint8ClampedArray(job.pixels);
  if (!('to' in job)) cleanEdges(p, job.side, job.side);
  const done = ('to' in job ? enlarge(p, ...job.from, ...job.to) : studio(p, job.side, job.whole, job.wall)).buffer as ArrayBuffer;
  (self as unknown as Worker).postMessage(done, [done]);
};
