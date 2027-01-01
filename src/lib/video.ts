/**
 * A short film of a product. The browser of the desk makes it small before it is sent, and a still picture of it for the time until it plays.
 * Both have the same name, and it says how wide and high they are, so the page keeps the right room for them.
 */
export const FILM = {
  /** Seconds. A longer one is cut here. */
  long: 60,
  /** The longer side in pixels. */
  side: 1280,
  /** One film, and all of them together. The store is free up to 1 GB, and the weekly copies of the shop lie there too. */
  most: 10_000_000, all: 500_000_000,
  /** The still picture of one. */
  still: 1_000_000,
};

const uuid = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}', size = '(\\d{2,4})x(\\d{2,4})';
export const filmName = new RegExp(`^${uuid}-${size}\\.(mp4|jpg)$`);
export const filmAddress = new RegExp(`^/video/${uuid}-${size}\\.mp4$`);

/** The still picture that belongs to a film, and its shape for CSS. */
export const stillOf = (url: string) => url.replace(/\.mp4$/, '.jpg');
export const shapeOf = (url: string) => { const [, w, h] = new RegExp(`${size}\\.mp4$`).exec(url) ?? []; return w ? `${Number(w)} / ${Number(h)}` : '9 / 16'; };
/** A film on its side is wider than high. */
export const isWide = (url: string) => { const [, w, h] = new RegExp(`${size}\\.mp4$`).exec(url) ?? []; return Number(w) > Number(h); };

/** What a film may weigh, so that a long one is no heavier than a short one: bits for each second of the picture. The sound takes about 100,000. */
export const bitsFor = (seconds: number) => Math.round(Math.min(2_200_000, Math.max(700_000, (FILM.most * 0.75 * 8) / Math.max(seconds, 1) - 100_000)));

/** A film with a shorter side under this looks a little soft, and the desk says so. Some phones write none that is smaller, so it grows to that. */
export const SOFT = 240;
/** Width and height, otherwise never larger than the film was, and even, because every phone wants that. */
export function sizeFor(width: number, height: number) {
  const scale = Math.min(FILM.side / Math.max(width, height), Math.max(1, SOFT / Math.min(width, height))), even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}
