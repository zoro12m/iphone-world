import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { isLeaked, LEAKED } from '~/lib/leaked';
import { requireStaff, startSession } from '~/lib/staff';
import { rpc } from '~/lib/supabase';

export const newPassword = z.string().min(8, 'Use at least 8 characters.').refine((v) => new TextEncoder().encode(v).length <= 72, 'That password is too long.');
const schema = z.object({ current: z.string().min(1, 'Enter your current password.').max(200), next: newPassword });

/** Staff change their own password. It signs out every other device, and keeps this one signed in. */
export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  const staff = await requireStaff(ctx);
  const { current, next } = await body(ctx.request, schema);
  if (await isLeaked(next)) throw new ApiError(422, 'check_fields', LEAKED, { next: LEAKED });
  const result = await rpc<{ ok?: boolean; locked?: boolean; session: number }>('staff_change_password', { p_id: staff.id, p_current: current, p_new: next });
  if (result.locked) throw new ApiError(429, 'locked', 'Too many wrong passwords. Try again in 15 minutes.');
  if (!result.ok) throw new ApiError(422, 'check_fields', 'That is not your current password.', { current: 'That is not your current password.' });
  await startSession(ctx, { id: staff.id, session: result.session });
  return { ok: true };
});
