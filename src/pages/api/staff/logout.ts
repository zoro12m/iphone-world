import { endpoint } from '~/lib/api';
import { endSession } from '~/lib/staff';

export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  await endSession(ctx).catch((error) => console.error(JSON.stringify({ event: 'sign_out_not_noted', error: String(error) })));
  return { ok: true };
});
