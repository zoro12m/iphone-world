import { handle } from '@astrojs/cloudflare/handler';
import { dailyCopy } from './lib/backup';
import { clearPagesNow } from './lib/catalog';
import { look } from './lib/ledger';
import { deliverNotifications } from './lib/notify';
import { trySharper } from './lib/sharper';
import { isConfigured, rpc } from './lib/supabase';

/** Reminders whose time has come go out with the other alerts, and so does the word about the day for the owner. */
async function alerts() {
  if (isConfigured()) await rpc('keep_house', {}).catch((error) => console.error(JSON.stringify({ event: 'house_failed', error: String(error) })));
  if (isConfigured()) await rpc('send_reminders', {}).catch((error) => console.error(JSON.stringify({ event: 'reminders_failed', error: String(error) })));
  return deliverNotifications();
}

/** Products with a day of their own go up when it has come. */
async function planned() {
  if (isConfigured() && await rpc<number>('show_planned', {})) await clearPagesNow();
}

export default {
  fetch: (request: Request, env: unknown, ctx: unknown) => handle(request as never, env as never, ctx as never),
  async scheduled() {
    // Side by side, so alerts that cannot be sent never stand in the way of the copy, or the other way round.
    const [sent, copy, phones, up] = await Promise.allSettled([alerts(), dailyCopy(), look({ every: 60 }), planned(), trySharper()]);
    if (up.status === 'rejected') console.error(JSON.stringify({ event: 'planned_failed', error: String(up.reason) }));
    if (sent.status === 'rejected') console.error(JSON.stringify({ event: 'notify_failed', error: String(sent.reason) }));
    else if (sent.value) console.log(JSON.stringify({ event: 'notifications_sent', count: sent.value }));
    // Tried again in 15 minutes. The owner sees it in the desk when the last copy gets too old.
    if (copy.status === 'rejected') console.error(JSON.stringify({ event: 'backup_failed', error: String(copy.reason), detail: copy.reason?.detail }));
    else if (copy.value) console.log(JSON.stringify({ event: 'backup_made', ...copy.value }));
    // A ledger that does not answer is written down by `look` itself. This is the database.
    if (phones.status === 'rejected') console.error(JSON.stringify({ event: 'ledger_failed', error: String(phones.reason) }));
  },
};
