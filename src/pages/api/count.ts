import { z } from 'zod';
import { body, endpoint } from '~/lib/api';
import { isConfigured, rpc } from '~/lib/supabase';

const schema = z.object({ event: z.enum(['search', 'search_none', 'bag', 'chat', 'visit', 'look', 'error', 'from', 'put', 'start', 'speed']), label: z.string().trim().max(120).default('') });

/** Small counts without anybody in them. The database drops words that look like a phone number, an email or a reference. */
export const POST = endpoint('LIMIT_LOOKUPS', async ({ request }) => {
  const { event, label } = await body(request, schema);
  if (isConfigured()) await rpc('count_event', { p_event: event, p_label: label });
  return new Response(null, { status: 204 });
});
