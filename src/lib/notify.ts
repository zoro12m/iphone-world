import { forget, listening, writeTo } from './devices';
import { env } from './env';
import { alertOf } from './push';
import { isConfigured, rpc, update } from './supabase';

interface Notification { id: number; kind: string; ref: string; body: string }

/** Returns why it did not arrive, or null. */
async function telegram(text: string): Promise<string | null> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? null : `HTTP ${res.status}`;
  } catch (error) {
    return (error as Error).name;
  }
}

/**
 * Tells the staff about new work: on every phone and computer where somebody turned alerts on, and in Telegram when that is set up.
 * Called right after an order and again every 15 minutes, so one that reached nobody is tried again. Reaching one place is enough.
 */
export async function deliverNotifications(): Promise<number> {
  if (!isConfigured()) return 0;
  const devices = await listening();
  const chat = Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
  if (!chat && !devices.length) {
    // Nobody listens. What is new waits in the desk, and whoever turns alerts on tomorrow does not get the old ones all at once.
    // This also touches the database, and regular activity keeps a free Supabase project awake.
    await update('notifications?select=id&sent_at=is.null&last_error=is.null', { sent_at: new Date().toISOString() });
    return 0;
  }
  // About a dozen alerts at a time, so this stays within the work and the 50 requests of the free plan. The rest follows in 15 minutes.
  const due = await rpc<Notification[]>('claim_notifications', { p_limit: Math.min(10, Math.max(1, Math.floor(12 / Math.max(1, devices.length)))) });
  const gone = new Set<number>();
  await Promise.all(due.map(async (n) => {
    const alert = alertOf(n);
    // How the day was is only for the owner. Without a phone of theirs there is nobody to tell.
    const to = n.kind === 'day' ? devices.filter((d) => d.owner) : devices;
    if (!to.length && !chat) return rpc('settle_notification', { p_id: n.id, p_error: null });
    const answers = await Promise.all([
      ...to.map((d) => writeTo(d, alert).then((a) => { if (a.gone) gone.add(d.id); return a.error; })),
      ...(chat ? [telegram(n.body)] : []),
    ]);
    await rpc('settle_notification', { p_id: n.id, p_error: answers.includes(null) ? null : answers[0] });
  }));
  if (gone.size) await forget(gone);
  return due.length;
}

export function notifySoon(locals: App.Locals) {
  const work = deliverNotifications().catch((error) => console.error(JSON.stringify({ event: 'notify_failed', error: String(error) })));
  (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext?.waitUntil(work);
}
