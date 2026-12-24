import { endpoint } from '~/lib/api';
import { searchWords } from '~/lib/desk-rows';
import { requireStaff } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await requireStaff(ctx);
  return rpc('staff_customers', { p_words: searchWords(ctx.url.searchParams.get('q') ?? '') });
});
