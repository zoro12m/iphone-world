import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { notifySoon } from '~/lib/notify';
import { insert } from '~/lib/supabase';

const schema = z.object({ name: field.name, phone: field.phone, body: z.string().trim().min(5, 'Write your question.').max(1500, 'Keep this under 1500 characters.') });

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const message = await body(request, schema);
  await insert('messages', message);
  await insert('notifications', { kind: 'message', ref: message.phone, body: `New question from ${message.name}, ${message.phone}\n${message.body}` });
  notifySoon(locals);
  return { ok: true };
});
