import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { deviceOf } from '~/lib/device';
import { notifySoon } from '~/lib/notify';
import { passSecond, type SignedIn } from '~/lib/second';
import { isNewDevice, startSession } from '~/lib/staff';
import { insert, rpc } from '~/lib/supabase';

const schema = z.object({
  email: z.email('Check the email address.'), password: z.string().min(1, 'Enter your password.').max(200),
  // Only for whoever turned the second step on. The form asks for it once the password is right.
  code: field.text(30), shared: z.boolean().default(false),
});

export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  const { email, password, code, shared } = await body(ctx.request, schema);
  let result = await rpc<SignedIn & { second?: boolean }>('staff_login', { p_email: email, p_password: password });
  if (result.locked) throw new ApiError(429, 'locked', 'Too many wrong passwords. Try again in 15 minutes.');
  if (!result.ok) throw new ApiError(401, 'wrong_password', 'That email and password do not match.');
  if (result.second) {
    if (!code) return { second: true };
    result = await passSecond(result.id, code);
  }
  await startSession(ctx, result, shared);
  // Somebody who got hold of a password comes with a device nobody has seen here. Whoever hears about new orders hears about that too. It never keeps anybody out.
  if (await isNewDevice(ctx, result.id).catch(() => false)) {
    await insert('notifications', { kind: 'sign_in', ref: String(result.id), body: `New sign-in to the desk\n${result.name}, on ${deviceOf(ctx.request.headers.get('User-Agent') ?? '')}. If that was nobody of the shop, change the password now.` })
      .then(() => notifySoon(ctx.locals)).catch((error) => console.error(JSON.stringify({ event: 'sign_in_alert_failed', error: String(error) })));
  }
  return { name: result.name, role: result.role, ...(result.paper && { left: result.left }) };
});
