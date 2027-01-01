import type { GoTrueClient } from '@supabase/auth-js';

export interface AuthConfig {
  url: string;
  key: string;
}

let client: Promise<GoTrueClient> | null = null;
const KEEP = 'iw-session';

/** Supabase Auth, loaded only when someone signs in or already has. */
export function authClient(config: AuthConfig): Promise<GoTrueClient> {
  return (client ??= import('@supabase/auth-js').then(
    ({ GoTrueClient: Client }) =>
      new Client({ url: `${config.url}/auth/v1`, headers: { apikey: config.key }, storageKey: KEEP, autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' }),
  ));
}

/** Whether somebody signed in here. What cannot be a session is thrown away: the library would stop at it, and nobody could sign in again. */
export function hasSession(): boolean {
  try {
    const kept = localStorage.getItem(KEEP);
    if (!kept) return false;
    let known: unknown = null;
    try { known = JSON.parse(kept); } catch { /* Half a session. */ }
    if (known && typeof known === 'object' && typeof (known as { access_token?: unknown }).access_token === 'string') return true;
    localStorage.removeItem(KEEP);
  } catch { /* This browser keeps nothing. */ }
  return false;
}

/** The signed-in customer's token, or null. Guests never download the auth library. */
export async function accessToken(config: AuthConfig | null): Promise<string | null> {
  if (!config || !hasSession()) return null;
  try {
    const { data } = await (await authClient(config)).getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
