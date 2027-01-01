import { work, type Job } from './studio-work';

/** It runs beside the page, because a phone needs a second or two for it. */
self.onmessage = ({ data: job }: MessageEvent<Job>) => {
  const done = work(job);
  (self as unknown as Worker).postMessage(done, [done]);
};
