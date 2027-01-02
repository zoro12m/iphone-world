import { work, type Made, type Order, type Page } from './studio-work';
import type { Piece } from '~/lib/sharp';

/** What goes from here to the page: a question, something for whoever waits, or the end. */
export type Tell = { ask: 'cut'; n: number; photo: Blob } | { ask: 'draw'; n: number; with: Parameters<Page['draw']> } | { says: string } | { show: Blob } | { made: Made } | { wrong: string };
/** What comes back: the photo to work on first, and then the answers. */
export type Hear = { order: Order } | { n: number; answer: unknown };

const waiting = new Map<number, (answer: unknown) => void>();
let asked = 0;
const post = (what: Tell, move: Transferable[] = []) => postMessage(what, { transfer: move });
const answer = <T>(what: (n: number) => void) => new Promise<T>((done) => { const n = ++asked; waiting.set(n, done as (answer: unknown) => void); what(n); });
const page: Page = {
  cut: (photo) => answer<Blob | string>((n) => post({ ask: 'cut', n, photo })),
  draw: (...all) => answer<Piece[] | null>((n) => post({ ask: 'draw', n, with: all }, [all[0]])),
  tell: (says) => post({ says }),
  show: (photo) => post({ show: photo }),
};

/** Everything that is done to a photo, beside the page. */
onmessage = async ({ data }: MessageEvent<Hear>) => {
  if ('n' in data) { waiting.get(data.n)?.(data.answer); waiting.delete(data.n); return; }
  try { post({ made: await work(data.order, page) }); } catch (error) { post({ wrong: error instanceof Error ? error.message : String(error) }); }
};
