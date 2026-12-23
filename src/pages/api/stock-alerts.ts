import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { insert, select } from '~/lib/supabase';

const schema = z.object({ slug: z.string().max(120), phone: field.phone, model: field.text(80) });

export const POST = endpoint('LIMIT_WRITES', async ({ request }) => {
  const { slug, phone, model } = await body(request, schema);
  const [product] = await select<{ id: number }>(`products?select=id&active=is.true&slug=eq.${encodeURIComponent(slug)}`);
  if (!product) throw new ApiError(404, 'product_gone', 'This product is no longer sold.');
  await insert('stock_alerts', { product_id: product.id, phone, model: model || null });
  return { ok: true };
});
