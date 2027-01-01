import { cleanEdges } from '~/lib/cutout';
import { crisp, enlarge, trueTo } from '~/lib/enlarge';
import { studio } from '~/lib/studio';

/** What a photo needs: to become larger, by itself or with what Cloudflare `made` of it, to become a photo of the shop once its background is gone, or its bite back. */
export type Job = { pixels: ArrayBuffer } & ({ from: [number, number]; to: [number, number]; made?: ArrayBuffer } | { side: number; whole: boolean; wall: boolean } | { wide: number; high: number });

export function work(job: Job): ArrayBuffer {
  const p = new Uint8ClampedArray(job.pixels);
  if ('to' in job) return (job.made ? trueTo(new Uint8ClampedArray(job.made), ...job.to, p, ...job.from) : enlarge(p, ...job.from, ...job.to)).buffer as ArrayBuffer;
  if ('wide' in job) { crisp(p, job.wide, job.high); return job.pixels; }
  cleanEdges(p, job.side, job.side);
  const out = studio(p, job.side, job.whole, job.wall);
  crisp(out, job.side, job.side);
  return out.buffer as ArrayBuffer;
}
