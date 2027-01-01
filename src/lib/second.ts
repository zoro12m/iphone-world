import { ApiError } from './api';
import { staffSecret } from './staff';
import { rpc, select } from './supabase';
import { isPaper, printOf, stepFor, unlock } from './totp';

export interface SecondRow { secret: string; on_since: string | null; recovery: string[] }
export const secondOf = async (id: number) => (await select<SecondRow>(`staff_second?select=secret,on_since,recovery&admin_id=eq.${id}`))[0] ?? null;

export interface SignedIn { ok?: boolean; locked?: boolean; id: number; name: string; role: string; session: number; left?: number; paper?: boolean }

/** The second step of a sign-in: a code from the app, or one from paper. */
export async function passSecond(id: number, code: string): Promise<SignedIn> {
  const row = await secondOf(id), secret = staffSecret(), paper = isPaper(code);
  const key = row && !paper ? await unlock(row.secret, secret) : null;
  const done = await rpc<SignedIn>('staff_second_step', { p_id: id, p_step: key ? await stepFor(key, code) : null, p_recovery: paper ? await printOf(code, secret) : null });
  if (done.locked) throw new ApiError(429, 'locked', 'Too many wrong codes. Try again in 15 minutes.');
  if (!done.ok) throw new ApiError(422, 'wrong_code', 'That code does not fit.', { code: paper ? 'That code does not fit, or it was used already.' : 'That code does not fit. Wait for the next one in your app.' });
  return done;
}
