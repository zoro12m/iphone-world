import { cleanEdges } from '~/lib/cutout';
import { crisp, detail, enlarge, LOOSE, trueTo } from '~/lib/enlarge';
import { joined, type Piece } from '~/lib/sharp';
import { studio } from '~/lib/studio';

/**
 * What a photo needs: a look at how much there is to see on it, to become larger, by itself or with the pieces the network made of it (`k` times as large, and
 * `whole` is the photo as it came, when it was made smaller for that), to become a photo of the shop once its background is gone, or its bite back.
 */
export type Job = { pixels: ArrayBuffer } & ({ look: [number, number] } | { from: [number, number]; to: [number, number]; made?: { all: Piece[]; k: number; whole?: { pixels: ArrayBuffer; size: [number, number] } } } | { side: number; whole: boolean; wall: boolean } | { wide: number; high: number });

export function work(job: Job): ArrayBuffer {
  const p = new Uint8ClampedArray(job.pixels);
  if ('look' in job) return Float32Array.of(detail(p, ...job.look)).buffer;
  if ('to' in job) {
    if (!job.made) return enlarge(p, ...job.from, ...job.to).buffer as ArrayBuffer;
    const { all, k, whole } = job.made, drawn = joined(all, k, ...job.from, ...job.to);
    if (!whole) return trueTo(drawn, ...job.to, p, ...job.from).buffer as ArrayBuffer;
    // What is seen through comes from the whole one, where its edge is finer. Until then it lies on white, as it did for the network.
    for (let i = 0; i < p.length; i += 4) { for (let c = 0; c < 3; c++) p[i + c] = (p[i + c] * p[i + 3]) / 255 + 255 - p[i + 3]; p[i + 3] = 255; }
    return trueTo(trueTo(drawn, ...job.to, p, ...job.from), ...job.to, new Uint8ClampedArray(whole.pixels), ...whole.size, LOOSE).buffer as ArrayBuffer;
  }
  if ('wide' in job) { crisp(p, job.wide, job.high); return job.pixels; }
  cleanEdges(p, job.side, job.side);
  const out = studio(p, job.side, job.whole, job.wall);
  crisp(out, job.side, job.side);
  return out.buffer as ArrayBuffer;
}
