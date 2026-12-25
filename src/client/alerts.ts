import { send, SendError } from './send';

/** How the desk sends a change. It loads the desk again afterwards, so its list of devices is right. */
type Save = <T = void>(change: Record<string, unknown>) => Promise<T>;

/**
 * Alerts on this phone or computer, for the staff desk.
 *   on, off       this browser can show them
 *   install       an iPhone or iPad in Safari: Apple only allows alerts for a site on the Home Screen
 *   refused       somebody said no, and only the settings of the browser can change that
 *   unsupported   this browser cannot do it at all
 */
export type AlertState = 'on' | 'off' | 'install' | 'refused' | 'unsupported';
export interface Alerts { state: AlertState; id: number | null }

const worker = '/desk-sw.js', scope = '/admin';
/** An iPad says that it is a Mac, and a Mac has no touch screen. */
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const can = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** What people call the thing in their hand. */
export function deviceName(): string {
  const agent = navigator.userAgent;
  if (/iPad/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/iPhone|iPod/.test(agent)) return 'iPhone';
  if (/Android/.test(agent)) return /Mobile/.test(agent) ? 'Android phone' : 'Android tablet';
  return /Windows/.test(agent) ? 'Windows computer' : /Mac/.test(agent) ? 'Mac' : 'Computer';
}
/** "this phone", as the desk speaks about it. */
export const thisDevice = () => { const name = deviceName(); return /iPhone|phone$/.test(name) ? 'this phone' : /iPad|tablet$/.test(name) ? 'this tablet' : 'this computer'; };

const toBytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sameKey = (sub: PushSubscription, key: string) => {
  const has = sub.options?.applicationServerKey;
  const [a, b] = [has && new Uint8Array(has), toBytes(key)];
  return !a || (a.length === b.length && a.every((byte, i) => byte === b[i]));
};
const current = async () => (await (await navigator.serviceWorker.getRegistration(scope))?.pushManager.getSubscription()) ?? null;

/** Looks whether this device hears about new work, and tells the shop who uses it now. */
export async function alertsHere(key: string): Promise<Alerts> {
  if (!can()) return { state: isApple() && !installed() ? 'install' : 'unsupported', id: null };
  if (Notification.permission === 'denied') return { state: 'refused', id: null };
  const sub = await current();
  if (!sub || Notification.permission !== 'granted') return { state: 'off', id: null };
  if (sameKey(sub, key)) {
    // Without an answer nothing has changed: this phone was on, so it still is.
    const { id } = await send<{ id: number | null | undefined }>('staff/device', { type: 'here', endpoint: sub.endpoint }).catch(() => ({ id: undefined }));
    if (id !== null) return { state: 'on', id: id ?? null };
  }
  // The shop does not write here any more: the phone was taken off the list, or its address changed.
  await sub.unsubscribe().catch(() => false);
  return { state: 'off', id: null };
}

/** Has to start from a tap. The first alert comes right away, as the proof that it works. */
export async function turnOn(key: string, save: Save): Promise<Alerts> {
  // First of all, because Safari only asks as long as the tap is fresh.
  const said = await Notification.requestPermission();
  if (said !== 'granted') return { state: said === 'denied' ? 'refused' : 'off', id: null };
  await navigator.serviceWorker.register(worker, { scope });
  const { pushManager } = await navigator.serviceWorker.ready;
  const old = await pushManager.getSubscription();
  if (old && !sameKey(old, key)) await old.unsubscribe();
  const sub = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) }).catch(() => {
    throw new SendError('This browser did not allow it. Check your internet, or try Safari, Chrome, Edge or Firefox.', 'no_subscription');
  });
  const { endpoint, keys } = sub.toJSON();
  try {
    const { id } = await save<{ id: number }>({ path: 'device', type: 'on', endpoint, p256dh: keys?.p256dh, auth: keys?.auth, label: deviceName() });
    return { state: 'on', id };
  } catch (error) {
    await sub.unsubscribe().catch(() => false);
    throw error;
  }
}

export async function turnOff(save: Save): Promise<Alerts> {
  const sub = await current();
  if (sub) {
    await save({ path: 'device', type: 'off', endpoint: sub.endpoint });
    await sub.unsubscribe().catch(() => false);
  }
  return { state: 'off', id: null };
}

export async function testAlert(save: Save): Promise<void> {
  await save({ path: 'device', type: 'test', endpoint: (await current())?.endpoint ?? '' });
}
