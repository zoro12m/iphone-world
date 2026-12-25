import { handle } from '@astrojs/cloudflare/handler';
import { weeklyCopy } from './lib/backup';
import { deliverNotifications } from './lib/notify';

export default {
  fetch: (request: Request, env: unknown, ctx: unknown) => handle(request as never, env as never, ctx as never),
  async scheduled() {
    // Side by side, so alerts that cannot be sent never stand in the way of the copy, or the other way round.
    const [sent, copy] = await Promise.allSettled([deliverNotifications(), weeklyCopy()]);
    if (sent.status === 'rejected') console.error(JSON.stringify({ event: 'notify_failed', error: String(sent.reason) }));
    else if (sent.value) console.log(JSON.stringify({ event: 'notifications_sent', count: sent.value }));
    // Tried again in 15 minutes. The owner sees it in the desk when the last copy gets too old.
    if (copy.status === 'rejected') console.error(JSON.stringify({ event: 'backup_failed', error: String(copy.reason), detail: copy.reason?.detail }));
    else if (copy.value) console.log(JSON.stringify({ event: 'backup_made', ...copy.value }));
  },
};
