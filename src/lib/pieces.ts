import type { Color, Piece } from './types';

/** A product can have sizes, colours, both or neither. One size in one colour is a piece. An empty text means there is nothing to choose. */
interface Range {
  storage_options: string[];
  colors: Color[];
  pieces: Piece[];
}
const orNone = (list: string[]) => (list.length ? list : ['']);

export const same = (a: Pick<Piece, 'storage' | 'color'>, b: Pick<Piece, 'storage' | 'color'>) => a.storage === b.storage && a.color === b.color;
export const count = (pieces: Piece[]) => pieces.reduce((n, x) => n + x.stock, 0);
export const pieceName = (x: Pick<Piece, 'storage' | 'color'>) => [x.storage, x.color].filter(Boolean).join(', ');

/** Every size and colour on the product's list, colour by colour, with how many there are of it. Those that are gone are in it with 0. */
export const listed = (p: Range): Piece[] =>
  orNone(p.colors.map((c) => c.name)).flatMap((color) =>
    orNone(p.storage_options).map((storage) => ({ storage, color, stock: p.pieces.find((x) => same(x, { storage, color }))?.stock ?? 0 })));

/** Pieces on the shelf that are not on the list: their colour was taken off, or nobody has said yet which one they are. */
export const unlisted = (p: Range): Piece[] => {
  const known = listed(p);
  return p.pieces.filter((x) => x.stock > 0 && !known.some((k) => same(k, x)));
};

/** What its sizes are: 256GB is storage, the 45mm of a watch is a size. */
const isStorage = (size: string) => /^\d+\s?[gt]b\b/i.test(size.trim());
export const storageOnly = (sizes: string[]) => sizes.filter(isStorage);
export const sizeWord = (sizes: string[]) => (sizes.every(isStorage) ? 'Storage' : 'Size');

/** The sizes somebody can buy now. All of them when there is none, or when the product is not counted at all. */
export const sizesNow = (p: Pick<Range, 'storage_options'> & { pieces?: Piece[] }) => {
  const now = p.storage_options.filter((s) => p.pieces?.some((x) => x.storage === s && x.stock > 0));
  return now.length ? now : p.storage_options;
};
