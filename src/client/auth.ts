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

/** The signed-in customer's token, or null. Guests never download the auth library. */
export async function accessToken(config: AuthConfig | null): Promise<string | null> {
  if (!config || !localStorage.getItem(KEEP)) return null;
  try {
    const { data } = await (await authClient(config)).getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
