/** The day it is in the shop, as 2026-12-27, wherever the device or the server is. `shop_day()` in the database says the same. */
export const shopDay = (at: Date | number = Date.now()) => new Date(at).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });

/** A day the shop stays closed although its hours say otherwise, and why, in the words of the owner. */
export interface DayOff { on: string; why: string }
export const MOST_DAYS_OFF = 40;
const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
/** Each day once, the first one first. `old` is the one day that had a box of its own before there was a list. */
export function readDaysOff(saved: unknown, old = ''): DayOff[] {
  const list = (Array.isArray(saved) ? saved : []).flatMap((x): DayOff[] => { const { on, why } = (x ?? {}) as Record<string, unknown>; return isDay(on) ? [{ on, why: typeof why === 'string' ? why.trim().slice(0, 40) : '' }] : []; });
  if (isDay(old) && !Array.isArray(saved)) list.push({ on: old, why: '' });
  return list.filter((d, i) => list.findIndex((x) => x.on === d.on) === i).sort((a, b) => a.on.localeCompare(b.on)).slice(0, MOST_DAYS_OFF);
}
/** A day off as a sentence says it: "Sunday 21 March". */
export const sayDay = (on: string) => new Date(`${on}T12:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
