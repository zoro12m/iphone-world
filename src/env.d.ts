/// <reference types="astro/client" />

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

declare module 'cloudflare:workers' {
  export const env: {
    SUPABASE_URL?: string;
    SUPABASE_SECRET_KEY?: string;
    SUPABASE_PUBLISHABLE_KEY?: string;
    STAFF_SESSION_SECRET?: string;
    TELEGRAM_BOT_TOKEN?: string;
    TELEGRAM_CHAT_ID?: string;
    LIMIT_WRITES?: RateLimiter;
    LIMIT_LOOKUPS?: RateLimiter;
  };
}
