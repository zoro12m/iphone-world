import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { clearPages } from '~/lib/catalog';
import { isTaken } from '~/lib/kind';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';
import { product, slugify } from './desk';

const schema = z.object({ products: z.array(product).min(1, 'Choose a product first.').max(50) });

/** New products out of a list, all or none. See src/lib/paste.ts, which reads the list in the browser. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const { products } = await body(ctx.request, schema, 400_000);
  // What goods cost is for the owner to say.
  const list = products.map(({ cost_price, video_url: _, ...p }) => ({ ...p, ...(staff.role === 'owner' && { cost_price }), slug: ((slug) => (isTaken(slug) ? `${slug}-1` : slug))(slugify(p.name_en) || 'item') }));
  const ids = await rpc<number[]>('staff_add_products', { p_products: list, p_by: staff.name || `staff ${staff.id}` });
  await clearPages(ctx);
  return { ids };
});
