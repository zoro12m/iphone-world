import { z } from 'zod';
import { body, endpoint, field } from '~/lib/api';
import { topicsOfMessages } from '~/config/services';
import { notifySoon } from '~/lib/notify';
import { insert } from '~/lib/supabase';

const schema = z.object({ name: field.name, phone: field.phone, body: z.string().trim().min(5, 'Write your question.').max(1500, 'Keep this under 1500 characters.'),
  topic: z.enum(['', ...topicsOfMessages]).default(''),
  // A reference that nobody could have is left out instead of refusing the question.
  ref: z.string().trim().toUpperCase().max(40).default('').transform((v) => /^(IW|RP|TI)[\s-]*([A-Z0-9]{4,12})$/.exec(v)?.slice(1).join('-') ?? '') });

export const POST = endpoint('LIMIT_WRITES', async ({ request, locals }) => {
  const message = await body(request, schema);
  const [{ id }] = await insert<{ id: number }>('messages', message);
  // The alert only says that there is one. Who asked, and what, stays in the desk.
  await insert('notifications', { kind: 'message', ref: String(id), body: `New question${message.topic ? ` about ${message.topic}` : ''}\nOpen the desk to read it.` });
  notifySoon(locals);
  return { ok: true };
});
