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

/** Every day with its hours, or nothing when a line cannot be read. A day that is not there, or closed, is left out. */
export function readHours(lines: string[] | null): Day[] | null {
  if (!lines?.length) return null;
  const found = new Map<number, Day | null>();
  for (const line of lines) {
    const m = /^\s*(every ?day|daily|[a-z]+(?:\s*(?:to|-|–|until|,|and|&)\s*[a-z]+)*)\s*[:,]?\s+(.+)$/i.exec(line.replace(/\s+/g, ' ').replace(/^([^:]*?):/, '$1 : ').replace(' : ', ' '));
    if (!m) return null;
    const who = m[1].toLowerCase();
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
    if (/^closed\b/i.test(m[2])) { days.forEach((d) => found.set(d, null)); continue; }
    const time = /^(?:from )?([\d:.]+ ?(?:am|pm)?) ?(?:to|-|–|until) ?([\d:.]+ ?(?:am|pm)?)$/i.exec(m[2].trim());
    const opens = time && minutes(time[1]), closes = time && opens !== null ? minutes(time[2], opens) : null;
    if (opens === null || closes === null || closes <= opens) return null;
    days.forEach((day) => found.set(day, { day, opens, closes }));
  }
  const open = [...found.values()].filter((d): d is Day => Boolean(d));
  return open.length ? open.sort((a, b) => a.day - b.day) : null;
}

export const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Day and minute in Lebanon, wherever the phone of the visitor thinks it is. */
export function inLebanon(now = new Date()): { day: number; at: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: dayOf(p.weekday), at: Number(p.hour) * 60 + Number(p.minute) };
}

/** "Open now, until 20:00", or when it opens again. `shut`: the shop said that it is closed today. */
export function openNow(days: Day[], { day, at }: { day: number; at: number }, shut = false): { open: boolean; text: string } {
  const today = shut ? undefined : days.find((d) => d.day === day);
  if (today && at >= today.opens && at < today.closes) return { open: true, text: `Open now, until ${clock(today.closes)}` };
  if (today && at < today.opens) return { open: false, text: `Closed now. Opens today at ${clock(today.opens)}` };
  for (let n = 1; n < 8; n++) {
    const next = days.find((d) => d.day === (day + n) % 7);
    if (next) return { open: false, text: `${shut ? 'Closed today' : 'Closed now'}. Opens ${n === 1 ? 'tomorrow' : dayNames[next.day]} at ${clock(next.opens)}` };
  }
  return { open: false, text: 'Closed now' };
}
