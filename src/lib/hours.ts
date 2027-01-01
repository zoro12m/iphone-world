import { sayDay, shopDay, type DayOff } from './day';

/**
 * The opening hours as the shop types them, one entry per line ("Monday to Saturday: 9:00 to 20:00", "Sunday: closed"), read for Google and for "open now".
 * A line nobody can be sure about makes the whole thing unknown: a wrong "open" is worse than none.
 */
export interface Day { day: number; opens: number; closes: number }
const names = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
export const dayNames = names.map((n) => n[0].toUpperCase() + n.slice(1));
const dayOf = (word: string) => names.findIndex((n) => word.length > 2 && n.startsWith(word.toLowerCase()));

function minutes(text: string, after = -1): number | null {
  const m = /^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i.exec(text.trim());
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0), half = m[3]?.toLowerCase();
  if (half ? h < 1 || h > 12 : h > 24) return null;
  if (half) h = (h % 12) + (half === 'pm' ? 12 : 0);
  // "9 to 8" is nine in the morning until eight in the evening.
  else if (!m[2] && after >= 0 && h * 60 <= after && h < 12) h += 12;
  const all = h * 60 + min;
  return min < 60 && all <= 1440 ? all : null;
}

/** Past midnight only when it is written so that nobody can read it as the afternoon: "01:00", "1 am" or "24:00", and not later than five. */
const night = (text: string, closes: number) => closes <= 300 && /^0|am$/i.test(text.trim()) ? closes + 1440 : null;

const span = /^(?:from )?([\d:.]+ ?(?:am|pm)?) ?(?:to|-|–|until) ?([\d:.]+ ?(?:am|pm)?)$/i;
/** One or more times of a day: "9:00 to 13:00, 15:00 to 20:00". Each one has to start after the one before it. */
function spans(text: string): [number, number][] | null {
  const all: [number, number][] = [];
  for (const part of text.split(/\s*(?:,|;|&|\band\b|\bthen\b)\s*/i)) {
    const time = span.exec(part.trim());
    const opens = time && minutes(time[1]);
    let closes = time && opens !== null ? minutes(time[2], opens) : null;
    if (opens === null || closes === null) return null;
    if (closes <= opens) closes = night(time![2], closes);
    if (closes === null || opens < (all.at(-1)?.[1] ?? 0)) return null;
    all.push([opens, closes]);
  }
  return all;
}

/**
 * Every day with its hours, or nothing when a line cannot be read. A day that is not there, or closed, is left out. A day with a break in the middle is there twice,
 * and a day that ends after midnight closes at more than 24 hours.
 */
export function readHours(lines: string[] | null): Day[] | null {
  if (!lines?.length) return null;
  const found = new Map<number, Day[]>();
  for (const line of lines) {
    const m = /^(every ?day|daily|[a-z]+(?:\s*(?:to|-|–|until|,|and|&)\s*[a-z]+)*)\s*[:,]?\s+(.+)$/i.exec(line.trim().replace(/\s+/g, ' ').replace(/^([a-z ,&–-]+?) ?: ?/i, '$1 '));
    if (!m) return null;
    const who = m[1].toLowerCase().replace(/days\b/g, 'day');
    let days: number[];
    if (/^(every ?day|daily)$/.test(who)) days = [0, 1, 2, 3, 4, 5, 6];
    else {
      const range = /^([a-z]+)\s*(?:to|-|–|until)\s*([a-z]+)$/.exec(who);
      if (range) {
        const from = dayOf(range[1]), to = dayOf(range[2]);
        if (from < 0 || to < 0) return null;
        days = [];
        for (let d = from; ; d = (d + 1) % 7) { days.push(d); if (d === to) break; }
      } else {
        days = who.split(/\s*(?:,|and|&)\s*/).map(dayOf);
        if (days.some((d) => d < 0)) return null;
      }
    }
    const times = /^closed\b/i.test(m[2]) ? [] : spans(m[2]);
    if (!times) return null;
    days.forEach((day) => found.set(day, times.map(([opens, closes]) => ({ day, opens, closes }))));
  }
  const open = [...found.values()].flat();
  return open.length ? open.sort((a, b) => a.day - b.day || a.opens - b.opens) : null;
}

/** The same hours in the words of the site, a week from Monday on: for the desk, so the owner sees at once whether the site understood them. */
export function sayHours(days: Day[]): string {
  const of = (d: number) => days.filter((x) => x.day === d).map((x) => `${clock(x.opens)} to ${clock(x.closes)}`).join(' and ') || 'closed';
  const groups: { from: number; to: number; text: string }[] = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const last = groups.at(-1), text = of(d);
    if (last?.text === text) last.to = d; else groups.push({ from: d, to: d, text });
  }
  return groups.length === 1 ? `Every day ${groups[0].text}` : groups.map((g) => `${g.from === g.to ? dayNames[g.from] : `${dayNames[g.from]} to ${dayNames[g.to]}`} ${g.text}`).join(', ');
}

export const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Everything a page needs to say whether the shop is open, small enough to stand in the page: the hours, and the days off as 2026-12-31. */
export type OpenFacts = [[number, number, number][], string[]];
export const openFacts = (hours: string[] | null, off: { on: string }[]): string | null => { const days = readHours(hours); return days && JSON.stringify([days.map((d) => [d.day, d.opens, d.closes]), off.map((d) => d.on)] satisfies OpenFacts); };
export const openFrom = ([days, off]: OpenFacts, now = new Date()) =>
  openNow(days.map(([day, opens, closes]) => ({ day, opens, closes })), inLebanon(now), (ahead) => off.includes(new Date(now.getTime() + ahead * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' })));

/** Why nobody can come on this day, or null. Without hours the site understands, any day that is not a day off will do. */
export function noVisit({ hours, daysOff }: { hours: string[] | null; daysOff: DayOff[] }, on: string): string | null {
  const off = daysOff.find((d) => d.on === on), days = readHours(hours), day = new Date(`${on}T12:00:00Z`).getUTCDay();
  if (off) return `We are closed on ${sayDay(on)}${off.why ? ` for ${off.why}` : ''}. Choose another day.`;
  return days && !days.some((d) => d.day === day) ? `We are closed on ${dayNames[day]}s. Choose another day.` : null;
}

/** Day and minute in Lebanon, wherever the phone of the visitor thinks it is. */
export function inLebanon(now = new Date()): { day: number; at: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: dayOf(p.weekday), at: Number(p.hour) * 60 + Number(p.minute) };
}

/** "Open now, until 20:00", or when it opens again. `off`: the shop said that it is closed today, or for each day from today on whether it is. */
export function openNow(days: Day[], { day, at }: { day: number; at: number }, off: boolean | ((ahead: number) => boolean) = false): { open: boolean; text: string; /** When somebody is there again, as in "We answer tomorrow from 09:00". */ next?: string } {
  const isOff = typeof off === 'function' ? off : (ahead: number) => off && ahead === 0, shut = isOff(0);
  // Yesterday can end after midnight.
  const late = days.find((d) => d.day === (day + 6) % 7 && at + 1440 < d.closes);
  const today = shut ? [] : days.filter((d) => d.day === day);
  const now = late ?? today.find((d) => at >= d.opens && at < d.closes), soon = today.find((d) => at < d.opens);
  if (now) return { open: true, text: `Open now, until ${clock(now.closes)}` };
  if (soon) return { open: false, text: `Closed now. Opens today at ${clock(soon.opens)}`, next: `today from ${clock(soon.opens)}` };
  for (let n = 1; n < 8; n++) {
    const next = !isOff(n) && days.find((d) => d.day === (day + n) % 7);
    if (next) return { open: false, text: `${shut ? 'Closed today' : 'Closed now'}. Opens ${n === 1 ? 'tomorrow' : dayNames[next.day]} at ${clock(next.opens)}`, next: `${n === 1 ? 'tomorrow' : dayNames[next.day]} from ${clock(next.opens)}` };
  }
  return { open: false, text: 'Closed now' };
}

/** How long the shop was open between two moments, in minutes, so an order of the night does not look late in the morning. Without hours the site understands: from 9 to 21. */
export function openMinutes(from: number, to: number, days: Day[] | null, off: { on: string }[] = []): number {
  const step = 15, week = days ?? names.map((_, day) => ({ day, opens: 540, closes: 1260 })), closed = new Set(off.map((d) => d.on));
  // After four days it is late in any case.
  let all = 0;
  for (let t = Math.max(from, to - 4 * 86_400_000); t < to; t += step * 60_000) {
    const { day, at } = inLebanon(new Date(t));
    if (week.some((d) => (d.day === day && at >= d.opens && at < d.closes) || (d.day === (day + 6) % 7 && at + 1440 < d.closes)) && !(closed.size && closed.has(shopDay(t)))) all += Math.min(step, (to - t) / 60_000);
  }
  return Math.floor(all);
}
