import { env } from 'cloudflare:workers';
import { isConfigured, rpc } from './supabase';

interface Notification {
  id: number;
  body: string;
}

/**
 * Sends waiting shop notifications to Telegram. Called right after an order and again by cron,
 * so a failed send is retried. Messages stay in the table until they are delivered.
 */
export async function deliverNotifications(): Promise<number> {
  if (!isConfigured()) return 0;
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    // Still touch the database: regular activity keeps a free Supabase project awake.
    await rpc('normalize_phone', { p: '' });
    return 0;
  }
  const due = await rpc<Notification[]>('claim_notifications', { p_limit: 10 });
  await Promise.all(
    due.map(async ({ id, body }) => {
      let failure: string | null = null;
      try {
        const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: body }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) failure = `HTTP ${res.status}`;
      } catch (error) {
        failure = (error as Error).name;
      }
      await rpc('settle_notification', { p_id: id, p_error: failure });
    }),
  );
  return due.length;
}

export function notifySoon(locals: App.Locals) {
  const work = deliverNotifications().catch((error) => console.error(JSON.stringify({ event: 'notify_failed', error: String(error) })));
  (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext?.waitUntil(work);
}
