import type { Piece, Where } from '~/lib/sharp';
import type { Ask } from './sharp.worker';

/**
 * Makes a photo larger with the network of sharp-net.ts, beside the page, so the desk never stands still. The graphics chip of the device does it when it
 * can, and otherwise several processors do, each of them one piece at a time. Nothing of it is loaded before somebody adds a photo that needs it.
 */
interface Crew { hands: Worker[]; chip: boolean }
/** How many pixels may be drawn anew: for a chip, and without one. What has more looks good enough when it is made larger by plain arithmetic. */
const MOST = { chip: 2_600_000, without: 820_000 };
/** How long it may take, in milliseconds: to get ready, one piece, and a whole photo. A phone that is slower than that goes on without. */
const READY = 45_000, PIECE = 20_000, PHOTO = 75_000;

/** What a worker answers. False when it could not, or said nothing for too long. */
const ask = <T>(hand: Worker, what: Ask, ms: number): Promise<T | false> => new Promise((done) => {
  const end = (answer: T | false) => { clearTimeout(late); hand.onmessage = hand.onerror = null; done(answer); }, late = setTimeout(() => end(false), ms);
  hand.onmessage = (e: MessageEvent<T | false>) => end(e.data);
  hand.onerror = () => end(false);
  hand.postMessage(what);
});

/** Several of them, as many as got ready. */
async function hire(n: number, chip: boolean): Promise<Worker[]> {
  const all = Array.from({ length: n }, () => new Worker(new URL('./sharp.worker.ts', import.meta.url), { type: 'module' }));
  const ok = await Promise.all(all.map((hand) => ask<boolean>(hand, { chip }, READY)));
  return all.filter((hand, i) => ok[i] || hand.terminate());
}
let crew: Promise<Crew> | null = null, home = 0;
const gather = async (chip: boolean): Promise<Crew> => {
  const one = chip ? await hire(1, true) : [];
  return one.length ? { hands: one, chip: true } : { hands: await hire(Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)), false), chip: false };
};
/** They wait a minute for the next photo, and then their memory is free again. */
const leave = () => { void crew?.then(({ hands }) => hands.forEach((hand) => hand.terminate()), () => {}); crew = null; };

async function work(pixels: ArrayBuffer, w: number, h: number, k: 2 | 4, where: Where[], tell: (part: number) => void): Promise<Piece[] | null> {
  const { hands, chip } = await (crew ??= gather(true));
  if (!hands.length || where.reduce((n, p) => n + p.wide * p.high, 0) > (chip ? MOST.chip : MOST.without)) return null;
  for (const hand of hands) hand.postMessage({ pixels, w, h, k } satisfies Ask);
  const left = [...where], all = left.length, made: Piece[] = [], from = performance.now();
  let failed = false;
  await Promise.all(hands.map(async (hand) => {
    for (let next = left.shift(); next && !failed; next = left.shift()) {
      const piece = await ask<Piece>(hand, next, PIECE);
      if (!piece) { failed = true; return; }
      made.push(piece);
      tell(made.length / all);
      // After a round it is clear how long the whole photo takes.
      if (made.length >= hands.length && ((performance.now() - from) / made.length) * all > PHOTO) failed = true;
    }
  }));
  if (!failed) return made;
  leave();
  // A chip that gave up: the processors try it once more.
  if (!chip) return null;
  crew = gather(false);
  return work(pixels, w, h, k, where, tell);
}

let queue: Promise<unknown> = Promise.resolve();
/** The pieces of a photo that lie at `where`, `k` times as large as they were, or null when this device cannot do it. One photo at a time. */
export function sharpened(pixels: ArrayBuffer, w: number, h: number, k: 2 | 4, where: Where[], tell: (part: number) => void = () => {}): Promise<Piece[] | null> {
  const mine = queue.then(async () => {
    clearTimeout(home);
    try { return await work(pixels, w, h, k, where, tell); } catch { leave(); return null; } finally { home = window.setTimeout(leave, 60_000); }
  });
  queue = mine;
  return mine;
}
/** Gets ready while somebody is still choosing a photo. A phone stands still for a moment when its chip starts, and nobody sees that behind the window with the photos. */
export function warm(): void {
  clearTimeout(home);
  crew ??= gather(true);
  void crew.then(() => { clearTimeout(home); home = window.setTimeout(leave, 120_000); }, leave);
}
