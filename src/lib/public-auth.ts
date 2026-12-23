import type { AuthConfig } from '~/client/auth';
import { env } from './env';

/** What the browser needs for customer sign-in. The publishable key is meant to be public. */
export const publicAuth = (): AuthConfig | null =>
  env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY ? { url: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY } : null;
