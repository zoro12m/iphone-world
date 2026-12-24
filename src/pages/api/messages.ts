import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { notifySoon } from '~/lib/notify';
import { insert } from '~/lib/supabase';

const schema = z.object({ name: field.name, phone: field.phone, body: z.string().trim().min(5, 'Write your question.').max(1500, 'Keep this under 1500 characters.') });

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const message = await body(request, schema);
  const [{ id }] = await insert<{ id: number }>('messages', message);
  // Telegram only hears that there is one. Who asked, and what, stays in the desk.
  await insert('notifications', { kind: 'message', ref: String(id), body: 'New question. Open the desk to read it.' });
  notifySoon(locals);
  return { ok: true };
});
