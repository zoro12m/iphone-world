import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { getCatalog } from '~/lib/catalog';
import { small } from '~/lib/photo-size';
import type { BagLine } from '~/lib/types';
import { items } from './quote';

/** What stands in the link of a bag, as the shop has it now. What is sold or gone comes back as a number only, and nothing is ordered or kept here. */
export const POST = endpoint('LIMIT_LOOKUPS', async ({ request }) => {
  const asked = (await body(request, z.object({ items }))).items, { products } = await getCatalog();
  const lines = asked.flatMap((a): BagLine[] => {
    const p = products.find((x) => x.slug === a.slug), piece = p?.pieces.find((x) => x.storage === (a.storage ?? '') && x.color === (a.color ?? ''));
    if (!p || !piece || (!p.preorder && piece.stock < 1)) return [];
    const photo = p.images.find((i) => i.color === a.color) ?? p.images[0];
    return [{
      slug: p.slug, name: p.name_en, price: p.price_on_request ? 0 : Number(p.storage_prices[piece.storage] ?? p.price), priceOnRequest: p.price_on_request, image: photo ? small(photo.url) : null,
      storage: a.storage, color: a.color, hex: p.colors.find((c) => c.name === a.color)?.hex ?? null, qty: p.preorder ? a.qty : Math.min(a.qty, piece.stock), most: p.preorder ? undefined : piece.stock,
    }];
  });
  return { lines, gone: asked.length - lines.length };
});
