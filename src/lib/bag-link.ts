import type { BagLine } from './types';

/** A bag as a link. What is in it stands behind the #, which a browser never sends to a server. Names, prices and stock come from the shop when it is opened. */
export type Sent = Pick<BagLine, 'slug' | 'storage' | 'color' | 'qty'>;

const safe = (v: string) => encodeURIComponent(v).replace(/~/g, '%7E');
export const bagLink = (origin: string, lines: Sent[]) => `${origin}/checkout#bag=${lines.slice(0, 30).map((l) => [l.slug, l.storage ?? '', l.color ?? '', String(l.qty)].map(safe).join('~')).join(',')}`;

/** What a link like that says. Anything that is not one is nothing. */
export function bagFrom(hash: string): Sent[] {
  const text = /^#bag=(.+)$/.exec(hash)?.[1];
  if (!text || text.length > 6000) return [];
  try {
    return text.split(',').slice(0, 30).flatMap((one) => {
      const [slug, storage, color, qty] = one.split('~').map(decodeURIComponent), n = Number(qty);
      return /^[a-z0-9-]{1,120}$/.test(slug) && Number.isInteger(n) && n > 0 && n <= 10 ? [{ slug, storage: storage?.slice(0, 40) || null, color: color?.slice(0, 60) || null, qty: n }] : [];
    });
  } catch { return []; }
}
