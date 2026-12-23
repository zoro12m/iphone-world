import library from '~/data/photos.json';
import type { Product, ProductImage } from './types';

interface LibraryPhoto { file: string; color: string | null; source: string; credit: string | null; licence: string }
const byModel = new Map(Object.entries(library.products as Record<string, LibraryPhoto[]>).map(([model, list]) => [model.toLowerCase(), list]));

/**
 * The shop's own photos always come first. Until a product has one, it shows a licensed photo of the
 * same model, in the same colour. Never a photo of another model or colour.
 */
export function photosFor(p: Pick<Product, 'name_en' | 'colors' | 'images'>): ProductImage[] {
  if (p.images.length) return p.images;
  const names = p.colors.map((c) => c.name.toLowerCase());
  return (byModel.get(p.name_en.toLowerCase()) ?? [])
    .filter((i) => !i.color || names.includes(i.color.toLowerCase()))
    .map((i) => ({ url: `/photos/${i.file}.webp`, color: p.colors.find((c) => c.name.toLowerCase() === i.color?.toLowerCase())?.name ?? null, credit: i.credit, library: true }))
    .sort((a, b) => names.indexOf(a.color?.toLowerCase() ?? '') - names.indexOf(b.color?.toLowerCase() ?? ''));
}

/** Our own files have a half-size copy. Uploaded photos have one size, because resizing them is not free. */
export const small = (url: string) => (url.startsWith('/photos/') ? url.replace(/\.webp$/, '-500.webp') : url);
export const srcset = (url: string, width = 1000) => (url.startsWith('/photos/') ? `${small(url)} 500w, ${url} ${width}w` : undefined);

export const photoCredits = () => [
  ...Object.entries(library.products as Record<string, LibraryPhoto[]>).flatMap(([model, list]) => list.map((i) => ({ ...i, what: [model, i.color].filter(Boolean).join(', ') }))),
  ...(library.site as LibraryPhoto[]).map((i) => ({ ...i, what: 'Page photo' })),
];
