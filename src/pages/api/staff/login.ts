import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { startSession } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

const schema = z.object({ email: z.email('Check the email address.'), password: z.string().min(1, 'Enter your password.').max(200) });

export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  const { email, password } = await body(ctx.request, schema);
  const result = await rpc<{ ok?: boolean; locked?: boolean; id: number; name: string; role: string; session: number }>('staff_login', { p_email: email, p_password: password });
  if (result.locked) throw new ApiError(429, 'locked', 'Too many wrong passwords. Try again in 15 minutes.');
  if (!result.ok) throw new ApiError(401, 'wrong_password', 'That email and password do not match.');
  await startSession(ctx, result);
  return { name: result.name, role: result.role };
});
