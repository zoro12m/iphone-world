import { z } from 'zod';
import { ApiError, body, endpoint } from '~/lib/api';
import { liveSince, readSession, requireStaff } from '~/lib/staff';
import { select, update } from '~/lib/supabase';

interface Row { id: string; device: string; shared: boolean; created_at: string; seen_at: string; session: number; admin_id: number; admins: { name: string; session_version: number } }

/** Where somebody is signed in right now. An owner sees everybody. */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), { s } = await readSession(ctx);
  const rows = await select<Row>(`staff_sessions?select=id,device,shared,created_at,seen_at,session,admin_id,admins!inner(name,session_version)&ended_at=is.null&admins.active=is.true&created_at=gt.${liveSince()}${
    staff.role === 'owner' ? '' : `&admin_id=eq.${staff.id}`}&order=seen_at.desc`);
  // A computer that is shared ends by itself after half an hour.
  const live = rows.filter((r) => r.session === r.admins.session_version && !(r.shared && Date.now() - Date.parse(r.seen_at) > 30 * 60_000));
  return { list: live.map((r) => ({ id: r.id, device: r.device, shared: r.shared, since: r.created_at, seen: r.seen_at, here: r.id === s, mine: r.admin_id === staff.id, name: r.admins.name })) };
});

const schema = z.union([z.object({ id: z.uuid() }), z.object({ others: z.literal(true) })]);
/** Ends one of them, or all of one's own but this one. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx), { s } = await readSession(ctx), c = await body(ctx.request, schema);
  const which = 'id' in c ? `id=eq.${c.id}${staff.role === 'owner' ? '' : `&admin_id=eq.${staff.id}`}` : `admin_id=eq.${staff.id}${s ? `&id=neq.${s}` : ''}`;
  const ended = await update<{ id: string }>(`staff_sessions?${which}&ended_at=is.null&select=id`, { ended_at: new Date().toISOString() });
  if ('id' in c && !ended.length) throw new ApiError(404, 'not_found', 'That one has ended already.');
  return { ended: ended.length };
});
