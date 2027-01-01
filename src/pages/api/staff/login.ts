import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { deviceOf } from '~/lib/device';
import { notifySoon } from '~/lib/notify';
import { isNewDevice, startSession } from '~/lib/staff';
import { insert, rpc } from '~/lib/supabase';

const schema = z.object({ email: z.email('Check the email address.'), password: z.string().min(1, 'Enter your password.').max(200) });

export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  const { email, password } = await body(ctx.request, schema);
  const result = await rpc<{ ok?: boolean; locked?: boolean; id: number; name: string; role: string; session: number }>('staff_login', { p_email: email, p_password: password });
  if (result.locked) throw new ApiError(429, 'locked', 'Too many wrong passwords. Try again in 15 minutes.');
  if (!result.ok) throw new ApiError(401, 'wrong_password', 'That email and password do not match.');
  await startSession(ctx, result);
  // Somebody who got hold of a password comes with a device nobody has seen here. Whoever hears about new orders hears about that too. It never keeps anybody out.
  if (await isNewDevice(ctx, result.id).catch(() => false)) {
    await insert('notifications', { kind: 'sign_in', ref: String(result.id), body: `New sign-in to the desk\n${result.name}, on ${deviceOf(ctx.request.headers.get('User-Agent') ?? '')}. If that was nobody of the shop, change the password now.` })
      .then(() => notifySoon(ctx.locals)).catch((error) => console.error(JSON.stringify({ event: 'sign_in_alert_failed', error: String(error) })));
  }
  return { name: result.name, role: result.role };
});
