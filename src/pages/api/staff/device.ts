import { z } from 'zod';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { canWriteTo, forget, listening, mostDevices, pushKey, writeTo } from '~/lib/devices';
import { requireStaff } from '~/lib/staff';
import { remove, select, update, upsert } from '~/lib/supabase';

const address = z.string().max(1000);
const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('on'), endpoint: address, p256dh: z.string().regex(/^[\w-]{87}$/), auth: z.string().regex(/^[\w-]{22}$/), label: field.text(40) }),
  z.object({ type: z.literal('here'), endpoint: address }),
  z.object({ type: z.literal('test'), endpoint: address }),
  z.object({ type: z.literal('off'), endpoint: address }),
  z.object({ type: z.literal('forget'), id: field.id }),
]);

const hello = { title: 'Alerts are on', body: 'New orders, repairs, trade-ins and questions show up like this.', tag: 'hello', url: '/admin' };
const row = (at: string) => `staff_devices?endpoint=eq.${encodeURIComponent(at)}`;

/** Alerts on one phone or computer. Everybody turns them on themselves, on the device in their hand. */
export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  const c = await body(ctx.request, schema);
  if (c.type === 'off') {
    await remove(row(c.endpoint));
    return { ok: true };
  }
  if (c.type === 'forget') {
    await remove(`staff_devices?id=eq.${c.id}&admin_id=eq.${staff.id}`);
    return { ok: true };
  }
  if (!(await pushKey())) throw new ApiError(503, 'alerts_not_set_up', 'Alerts are not set up yet.');
  // The device belongs to whoever uses it now, with the password they have now.
  const own = async () => {
    const [{ session_version }] = await select<{ session_version: number }>(`admins?select=session_version&id=eq.${staff.id}`);
    return { admin_id: staff.id, session: session_version };
  };
  switch (c.type) {
    case 'here': {
      const [known] = await update<{ id: number }>(`${row(c.endpoint)}&select=id`, await own());
      return { id: known?.id ?? null };
    }
    case 'test': {
      const device = (await listening()).find((d) => d.endpoint === c.endpoint);
      if (!device) throw new ApiError(409, 'alerts_off', 'Alerts are off on this device. Turn them on again.');
      const { error, gone } = await writeTo(device, { ...hello, title: 'This is a test', body: 'A new order looks like this. Tap it and the desk opens.' });
      if (gone) await forget([device.id]);
      if (error) throw new ApiError(502, gone ? 'alerts_off' : 'not_delivered', gone ? 'This device stopped its alerts. Turn them on again.' : 'The alert did not go out. Try again in a minute.');
      return { ok: true };
    }
    case 'on': {
      if (!canWriteTo(c.endpoint)) {
        console.error(JSON.stringify({ event: 'push_service_unknown', service: URL.canParse(c.endpoint) ? new URL(c.endpoint).hostname : '' }));
        throw new ApiError(422, 'unknown_service', 'Alerts do not work in this browser. Use Safari, Chrome, Edge or Firefox.');
      }
      const others = (await listening()).filter((d) => d.endpoint !== c.endpoint);
      if (others.length >= mostDevices) throw new ApiError(409, 'too_many_devices', `Alerts are already on for ${mostDevices} devices. Turn one off first.`);
      // The first alert is the proof that this device can be reached. Only then is it kept.
      const { error } = await writeTo(c, hello);
      if (error) throw new ApiError(502, 'not_delivered', 'This device could not be reached, so alerts stay off. Try again in a minute.');
      await upsert('staff_devices', 'endpoint', { ...(await own()), endpoint: c.endpoint, p256dh: c.p256dh, auth: c.auth, label: c.label });
      const [{ id }] = await select<{ id: number }>(`${row(c.endpoint)}&select=id`);
      return { id };
    }
  }
});
