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
const shown = (i: ProductImage): ProductImage => (env.SUPABASE_URL && i.url.startsWith(store()) ? { ...i, url: `/img/${i.url.slice(store().length)}` } : i);

/**
 * The shop's own photos always come first. Until a product has one, it shows a licensed photo of the
 * same model, in the same colour. Never a photo of another model or colour.
 */
export function photosFor(p: Pick<Product, 'name_en' | 'colors' | 'images'>): ProductImage[] {
  if (p.images.length) return p.images.map(shown);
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
