import { again, cuts } from '~/data/cuts';
import library from '~/data/photos.json';
import { env } from './env';
import type { Product, ProductImage } from './types';

interface LibraryPhoto { file: string; color: string | null; source: string; credit: string | null; licence: string }
const byModel = new Map(Object.entries(library.products as Record<string, LibraryPhoto[]>).map(([model, list]) => [model.toLowerCase(), list]));

/**
 * Uploaded photos are shown from our own address, src/pages/img. Cloudflare keeps them there, so the store at Supabase sends each one once and
 * not to every visitor: its free plan ends at 5 GB a month, and then the whole shop would stop.
 */
const store = () => `${env.SUPABASE_URL}/storage/v1/object/public/products/products/`;
const nameOf = (url: string) => url.slice(url.lastIndexOf('/') + 1).replace(/(-\d+w)?\.\w+$/, '');
function shown(i: ProductImage): ProductImage {
  const url = env.SUPABASE_URL && i.url.startsWith(store()) ? `/img/${i.url.slice(store().length)}` : i.url;
  const cut = cuts[nameOf(url)];
  return cut ? { ...i, url: `/cut/${cut.file}.webp`, wall: url, row: cut.row } : { ...i, url };
}
/** A photo without a wall is seen through where nothing is. Everything else fills its place from edge to edge. */
export const isCut = (url: string) => url.startsWith('/cut/');

/**
 * The shop's own photos always come first. Until a product has one, it shows a licensed photo of the
 * same model, in the same colour. Never a photo of another model or colour.
 */
export function photosFor(p: Pick<Product, 'name_en' | 'colors' | 'images'>): ProductImage[] {
  if (p.images.length) {
    const all = p.images.map(shown);
    return all[0].wall ? all.filter((i) => !again.has(nameOf(i.url))) : all;
  }
  const names = p.colors.map((c) => c.name.toLowerCase());
  return (byModel.get(p.name_en.toLowerCase()) ?? [])
    .filter((i) => !i.color || names.includes(i.color.toLowerCase()))
    .map((i) => ({ url: `/photos/${i.file}.webp`, color: p.colors.find((c) => c.name.toLowerCase() === i.color?.toLowerCase())?.name ?? null, credit: i.credit, library: true }))
    .sort((a, b) => names.indexOf(a.color?.toLowerCase() ?? '') - names.indexOf(b.color?.toLowerCase() ?? ''));
}

export { small, srcset } from './photo-size';

export const photoCredits = () => [
  ...Object.entries(library.products as Record<string, LibraryPhoto[]>).flatMap(([model, list]) => list.map((i) => ({ ...i, what: [model, i.color].filter(Boolean).join(', ') }))),
  ...(library.site as LibraryPhoto[]).map((i) => ({ ...i, what: 'Page photo' })),
];
