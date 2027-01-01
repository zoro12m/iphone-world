import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { note, requireStaff, staffSecret } from '~/lib/staff';
import { secondOf } from '~/lib/second';
import { remove, rpc, select, update, upsert } from '~/lib/supabase';
import { addressOf, lock, newKey, paperCodes, printOf, stepFor, unlock } from '~/lib/totp';

const password = z.string().min(1, 'Enter your password.').max(200);
const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('begin') }),
  z.object({ type: z.literal('on'), code: z.string().trim().min(1, 'Enter the code of the app.').max(20) }),
  z.object({ type: z.literal('codes'), password }),
  z.object({ type: z.literal('off'), password }),
]);

/** Whether the second step is on for whoever asks, and how many codes on paper are left. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const row = await secondOf((await requireStaff(ctx)).id);
  return { on: Boolean(row?.on_since), since: row?.on_since ?? null, left: row?.recovery.length ?? 0 };
});

/** Everybody turns the second step on and off for themselves. An owner can only turn it off for somebody who lost their phone: see `staff_save_account`. */
export const POST = endpoint('LIMIT_WRITES', async (ctx) => {
  const staff = await requireStaff(ctx), c = await body(ctx.request, schema), secret = staffSecret();
  const row = await secondOf(staff.id);
  const sure = async (typed: string) => {
    const [{ email }] = await select<{ email: string }>(`admins?select=email&id=eq.${staff.id}`);
    const done = await rpc<{ ok?: boolean; locked?: boolean }>('staff_login', { p_email: email, p_password: typed });
    if (done.locked) throw new ApiError(429, 'locked', 'Too many wrong passwords. Try again in 15 minutes.');
    if (!done.ok) throw new ApiError(422, 'check_fields', 'That is not your password.', { password: 'That is not your password.' });
  };
  const paper = async () => { const codes = paperCodes(); return { codes, prints: await Promise.all(codes.map((code) => printOf(code, secret))) }; };
  switch (c.type) {
    case 'begin': {
      if (row?.on_since) throw new ApiError(409, 'second_on', 'The second step is on already.');
      const [{ email }] = await select<{ email: string }>(`admins?select=email&id=eq.${staff.id}`), key = newKey();
      await upsert('staff_second', 'admin_id', { admin_id: staff.id, secret: await lock(key, secret), on_since: null, last_step: 0, recovery: [], failures: 0, locked_until: null });
      return { key, address: addressOf(key, email) };
    }
    case 'on': {
      if (!row || row.on_since) throw new ApiError(409, 'second_gone', 'Start again, this page was open too long.');
      const key = await unlock(row.secret, secret), step = key ? await stepFor(key, c.code) : null;
      if (step === null) throw new ApiError(422, 'check_fields', 'That code does not fit.', { code: 'That code does not fit. Look at the app again, and at the clock of your phone.' });
      const { codes, prints } = await paper();
      await update(`staff_second?admin_id=eq.${staff.id}`, { on_since: new Date().toISOString(), last_step: step, recovery: prints });
      note(ctx, staff, 'Turned on the second step to sign in');
      return { codes };
    }
    case 'codes': {
      await sure(c.password);
      const { codes, prints } = await paper();
      if (!(await update(`staff_second?admin_id=eq.${staff.id}&on_since=not.is.null`, { recovery: prints })).length) throw new ApiError(409, 'second_off', 'The second step is off.');
      return { codes };
    }
    case 'off':
      await sure(c.password);
      await remove(`staff_second?admin_id=eq.${staff.id}`);
      note(ctx, staff, 'Turned off the second step to sign in');
      return { ok: true };
  }
});
