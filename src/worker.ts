import { handle } from '@astrojs/cloudflare/handler';
import { deliverNotifications } from './lib/notify';

export default {
  fetch: (request: Request, env: unknown, ctx: unknown) => handle(request as never, env as never, ctx as never),
  async scheduled() {
    const sent = await deliverNotifications();
    if (sent) console.log(JSON.stringify({ event: 'notifications_sent', count: sent }));
  },
};
