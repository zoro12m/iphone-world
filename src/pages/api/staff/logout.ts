import { endpoint } from '~/lib/api';
import { endSession } from '~/lib/staff';

export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  endSession(ctx);
  return { ok: true };
});
