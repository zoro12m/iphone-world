/**
 * Every photo has smaller copies for lists and small screens. Our own files are called `x.webp` and `x-500.webp`. An uploaded photo is
 * `<id>-1200w.webp` and `<id>-640w.webp`: the number is its short side, because the shop shows every photo in a square. A large one is `<id>-2000wm.webp`,
 * and the m says that there is one in the middle as well, `<id>-1320w.webp`: as wide as the sharpest phone, so the largest is fetched only by who looks closer.
 * The desk makes them all before it sends them, since resizing them at Cloudflare or Supabase is not free. A photo without a number has one size.
 * An s at the end says that the desk looked whether it can be sharper (src/client/sharp.ts). Older ones have none, and the desk offers to do it.
 */
export const SMALL = 640, MIDDLE = 1320;
/** How many photos a product has at most. */
export const MOST_PHOTOS = 20;
/** No photo that is sent weighs more, in bytes. The desk packs it again until that is so, and the shop takes nothing heavier. */
export const HEAVIEST = 4_000_000;
/** How the desk makes a photo, as a number that goes along with it. One more when photos are made in another way: a desk that was left open since before would go on with the old one, and is asked to load again instead. */
export const RECIPE = '4';
const uploaded = /-(\d+)w(m?)s?(\.\w+)$/;
const ours = (url: string) => url.startsWith('/photos/');

/** Asking for the small one of a small one gives the same one: a line in the bag keeps whichever it was made with. */
export const small = (url: string) => (ours(url) ? url.replace(/(?<!-500)\.webp$/, '-500.webp') : url.replace(uploaded, `-${SMALL}w$3`));
export const srcset = (url: string, width = 1000) => {
  if (ours(url)) return `${small(url)} 500w, ${url} ${width}w`;
  const [, side, more] = uploaded.exec(url) ?? [];
  return side ? `${small(url)} ${SMALL}w, ${more ? `${url.replace(uploaded, `-${MIDDLE}w$3`)} ${MIDDLE}w, ` : ''}${url} ${side}w` : undefined;
};

/** Whether a photo the shop uploaded can perhaps be sharper than it is, because it is older than that. */
export const isOld = (url: string) => /\/products\/[^/]+$|^\/img\//.test(url) && !/s\.\w+$/.test(url);

/** A photo without a wall is seen through where nothing is. Everything else fills its place from edge to edge. */
export const isCut = (url: string) => url.startsWith('/cut/');
