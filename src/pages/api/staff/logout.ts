import { endpoint } from '~/lib/api';
import { endSession } from '~/lib/staff';

export const POST = endpoint('LIMIT_LOOKUPS', async (ctx) => {
  endSession(ctx);
  return { ok: true };
});
