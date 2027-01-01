import { dayNames, inLebanon, type Day, type OpenFacts } from './hours';

/**
 * When an order comes, worked out from the words the owner typed for an area ("1 to 2 days", "Same day") and the opening hours. Nothing is promised that
 * nobody typed: without hours the site understands, or with words nobody can count with, there is no day.
 */
export function daysOf(eta: string): [number, number] | null {
  const t = eta.toLowerCase().trim();
  const now = /\bsame\b|\btoday\b/.test(t), next = /\bnext day\b|\btomorrow\b/.test(t);
  if (now || next) return [now ? 0 : 1, next ? 1 : 0];
  const hours = /(?:(\d{1,3})\s*(?:to|-|–)\s*)?(\d{1,3})\s*(?:hours?|hrs?|h)\b/.exec(t);
  if (hours) { const most = Math.ceil(Number(hours[2]) / 24); return Number(hours[2]) < 12 ? [0, 0] : [hours[1] ? Math.floor(Number(hours[1]) / 24) : Math.min(1, most), most]; }
  const days = /(?:(\d{1,2})\s*(?:to|-|–)\s*)?(\d{1,2})\s*(?:working\s+|business\s+|work\s+)?days?\b/.exec(t);
  if (!days) return null;
  const most = Number(days[2]), least = days[1] ? Number(days[1]) : most;
  return least <= most && most <= 14 ? [least, most] : null;
}

/** An hour before the door closes is the last moment that still counts for today. */
const LAST = 60;
/** "today", "tomorrow or Saturday", "Monday to Wednesday". Only days on which the shop is open count. */
export function dueText(eta: string, [week, off]: OpenFacts, now = new Date()): string | null {
  const span = daysOf(eta), days = week.map(([day, opens, closes]): Day => ({ day, opens, closes }));
  if (!span || !days.length) return null;
  const { day, at } = inLebanon(now);
  const open = (ahead: number) => days.some((d) => d.day === (day + ahead) % 7) && !off.includes(new Date(now.getTime() + ahead * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' }));
  const today = open(0) && days.some((d) => d.day === day && at < d.closes - LAST);
  // Every open day from the one on which somebody can start with it.
  const coming: number[] = [];
  for (let n = today ? 0 : 1; coming.length <= span[1] && n < 40; n++) if (open(n)) coming.push(n);
  if (coming.length <= span[1]) return null;
  const say = (n: number) => {
    if (n < 2) return ['today', 'tomorrow'][n];
    const date = new Date(now.getTime() + n * 86_400_000);
    return n < 7 ? dayNames[(day + n) % 7] : `${dayNames[(day + n) % 7]} ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Beirut' })}`;
  };
  const [from, to] = [coming[span[0]], coming[span[1]]];
  return from === to ? say(from) : `${say(from)} ${span[1] - span[0] === 1 ? 'or' : 'to'} ${say(to)}`;
}
