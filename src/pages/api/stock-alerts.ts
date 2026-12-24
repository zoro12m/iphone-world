import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { insert, select } from '~/lib/supabase';
import type { Color } from '~/lib/types';

const schema = z.object({ slug: z.string().max(120), phone: field.phone, model: field.text(80), storage: field.text(40), color: field.text(60) });

export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const { slug, phone, model, storage, color } = await body(request, schema);
  const [product] = await select<{ id: number; storage_options: string[]; colors: Color[] }>(`products?select=id,storage_options,colors&active=is.true&slug=eq.${encodeURIComponent(slug)}`);
  if (!product) throw new ApiError(404, 'product_gone', 'This product is no longer sold.');
  await insert('stock_alerts', { product_id: product.id, phone, model: model || null,
    // Which one they wait for, as long as the shop has it on the list.
    storage: product.storage_options.includes(storage) ? storage : null, color: product.colors.some((c) => c.name === color) ? color : null,
  });
  return { ok: true };
});
