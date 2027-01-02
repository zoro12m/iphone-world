import { env as bindings } from 'cloudflare:workers';

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** The part of a Cloudflare KV store that the weekly copy and the films of products use. */
interface Store {
  get<T>(key: string, type: 'json'): Promise<T | null>;
  get(key: string, type: 'stream' | { type: 'stream'; cacheTtl: number }): Promise<ReadableStream<Uint8Array> | null>;
  getWithMetadata<M>(key: string, type: 'stream' | { type: 'stream'; cacheTtl: number }): Promise<{ value: ReadableStream<Uint8Array> | null; metadata: M | null }>;
  put(key: string, value: ArrayBufferView | string, options?: { metadata?: unknown }): Promise<void>;
  delete(key: string): Promise<void>;
  list<T>(options: { prefix: string; cursor?: string }): Promise<{ keys: { name: string; metadata?: T }[]; list_complete?: boolean; cursor?: string }>;
}

/** The part of Cloudflare Images that takes a background away, and makes a photo larger and sharper. */
interface Pictures {
  input(photo: ReadableStream<Uint8Array>): {
    transform(how: { segment: 'foreground' } | { width: number; height: number; fit: 'contain'; upscale: 'generate' }): { output(as: { format: 'image/webp'; quality: number }): Promise<{ image(): ReadableStream<Uint8Array> }> };
  };
}

/** Settings from .dev.vars locally and from the Cloudflare dashboard in production. All optional: see README. */
export const env = bindings as unknown as {
  SUPABASE_URL?: string;
  SUPABASE_SECRET_KEY?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  STAFF_SESSION_SECRET?: string;
  /** The old shop's name for the same thing. */
  AUTH_SECRET?: string;
  /** Signs the alerts on the phones of the staff: src/lib/push.ts. */
  PUSH_KEY?: string;
  /** The address of the shop's money ledger, a system of its own. Without it the desk does not mention it: src/lib/ledger.ts. */
  LEDGER_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  /** Private, and only for the copies of src/lib/backup.ts. */
  BACKUPS?: Store;
  /** The films of products, which everybody may see: src/lib/films.ts. */
  FILMS?: Store;
  /** The files of the site itself. */
  ASSETS?: { fetch(request: Request): Promise<Response> };
  /** Only for src/lib/pictures.ts. */
  IMAGES?: Pictures;
  LIMIT_WRITES?: RateLimiter;
  LIMIT_LOOKUPS?: RateLimiter;
  LIMIT_STAFF?: RateLimiter;
};
