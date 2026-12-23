import { env as bindings } from 'cloudflare:workers';

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** Settings from .dev.vars locally and from the Cloudflare dashboard in production. All optional: see README. */
export const env = bindings as unknown as {
  SUPABASE_URL?: string;
  SUPABASE_SECRET_KEY?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  STAFF_SESSION_SECRET?: string;
  /** The old shop's name for the same thing. */
  AUTH_SECRET?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  LIMIT_WRITES?: RateLimiter;
  LIMIT_LOOKUPS?: RateLimiter;
  LIMIT_STAFF?: RateLimiter;
};
