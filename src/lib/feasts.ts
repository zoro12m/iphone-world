/** Days many people in Lebanon buy presents for. The desk says so two weeks ahead. Nothing of it shows to customers by itself. */
export interface Feast { name: string; on: string; /** The moon decides, so it can be a day earlier or later. */ about?: boolean }

const pad = (n: number) => String(n).padStart(2, '0');
const at = (year: number, month: number, day: number) => `${year}-${pad(month)}-${pad(day)}`;
const later = (on: string, days: number) => new Date(Date.parse(`${on}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Easter of the western churches, by the rule of Meeus. */
export function easter(year: number): string {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return at(year, Math.floor(n / 31), (n % 31) + 1);
}
/** The last Friday of November, after the fourth Thursday. */
function blackFriday(year: number): string {
  const first = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  return at(year, 11, 1 + ((4 - first + 7) % 7) + 21 + 1);
}

let moon: Intl.DateTimeFormat | null = null;
/** The day and the month of the calendar of Umm al-Qura, as "10-1". Null where a browser does not know it. */
function moonDay(on: string): string | null {
  try {
    moon ??= new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
    if (!moon.resolvedOptions().calendar.startsWith('islamic')) return null;
    const parts = moon.formatToParts(new Date(`${on}T12:00:00Z`)), part = (type: string) => parts.find((p) => p.type === type)?.value;
    return `${part('month')}-${part('day')}`;
  } catch {
    return null;
  }
}
const moons: Record<string, string> = { '9-1': 'Ramadan', '10-1': 'Eid al-Fitr', '12-10': 'Eid al-Adha' };

/** The next one that is at most two weeks away, or null. */
export function feastAhead(today: string): Feast | null {
  const year = Number(today.slice(0, 4)), last = later(today, 14);
  const fixed: Feast[] = [year, year + 1].flatMap((y) => [
    { name: 'Valentine’s Day', on: at(y, 2, 14) }, { name: 'Mother’s Day', on: at(y, 3, 21) }, { name: 'Easter', on: easter(y) }, { name: 'The start of school', on: at(y, 9, 15), about: true },
    { name: 'Black Friday', on: blackFriday(y) }, { name: 'Christmas', on: at(y, 12, 25) },
  ]);
  const ahead = fixed.filter((f) => f.on > today && f.on <= last);
  for (let i = 1; i <= 14; i++) { const on = later(today, i), name = moons[moonDay(on) ?? '']; if (name) ahead.push({ name, on, about: true }); }
  return ahead.sort((a, b) => a.on.localeCompare(b.on))[0] ?? null;
}
