import { env } from './env';
import { isPushService, openKey, push, type Alert, type Device } from './push';
import { remove, select } from './supabase';

/** The phones and computers of the staff that hear about new work. */
export interface Listening extends Device { id: number; admin_id: number; label: string; created_at: string; /** Of an owner: what the shop earns is only for them. */ owner: boolean }

/** One order writes to all of them, and locking a text takes the Worker up to 0.7 of the 10 ms that the free plan gives it. */
export const mostDevices = 10;

/** Only of people who still work here, and only as long as the password they signed in with is still theirs. */
export async function listening(): Promise<Listening[]> {
  if (!env.PUSH_KEY) return [];
  const rows = await select<Omit<Listening, 'owner'> & { session: number; admins: { session_version: number; role: string } }>(
    'staff_devices?select=id,admin_id,endpoint,p256dh,auth,label,created_at,session,admins!inner(session_version,role)&admins.active=is.true&order=id');
  return rows.filter((d) => d.session === d.admins.session_version).map((d) => ({ ...d, owner: d.admins.role === 'owner' }));
}

/** What a browser needs before it lets this shop write to it, or null when alerts are not set up. */
export async function pushKey(): Promise<string | null> {
  if (!env.PUSH_KEY) return null;
  try {
    return (await openKey(env.PUSH_KEY)).shown;
  } catch {
    // The value stays out of the logs.
    console.error(JSON.stringify({ event: 'push_key_unreadable' }));
    return null;
  }
}

export const canWriteTo = (endpoint: string) => isPushService(endpoint, env.SUPABASE_URL?.startsWith('http://127.0.0.1') ?? false);
export const writeTo = (device: Device, alert: Alert) => push(device, alert, env.PUSH_KEY!);
export const forget = (ids: Iterable<number>) => remove(`staff_devices?id=in.(${[...ids].join(',')})`);
