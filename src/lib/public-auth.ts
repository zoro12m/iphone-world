import type { AuthConfig } from '~/client/auth';
import type { Shop } from '~/config/shop';
import { env } from './env';

/** What the browser needs for customer sign-in, once the owner has switched accounts on. The publishable key is meant to be public. */
export const publicAuth = (shop: Pick<Shop, 'accounts'>): AuthConfig | null =>
  shop.accounts && env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY ? { url: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY } : null;
