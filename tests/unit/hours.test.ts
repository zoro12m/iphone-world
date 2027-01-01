import { describe, expect, it } from 'vitest';
import { clock, inLebanon, openMinutes, openNow, readHours, sayHours } from '~/lib/hours';

const days = (lines: string[]) => readHours(lines)?.map((d) => `${d.day} ${clock(d.opens)} ${clock(d.closes)}`) ?? null;

describe('the opening hours as the owner types them', () => {
  it('reads what people write', () => {
    expect(days(['Monday to Saturday: 9:00 to 20:00', 'Sunday: closed'])).toEqual([1, 2, 3, 4, 5, 6].map((d) => `${d} 09:00 20:00`));
    expect(days(['Mon - Fri 9am - 8pm', 'Sat, Sun: 10 to 6'])).toEqual(['0 10:00 18:00', ...[1, 2, 3, 4, 5].map((d) => `${d} 09:00 20:00`), '6 10:00 18:00']);
    expect(days(['Every day: 10:00 - 22:00'])).toHaveLength(7);
  });
  it('reads it without a colon or spaces too, and days in the plural', () => {
    for (const line of ['Daily 10:00-22:00', 'Every day: 10:00–22:00', 'every day 10am-10pm', 'Everyday from 10 to 10pm', 'Mondays to Sundays: 10.00 - 22.00']) expect(days([line]), line).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => `${d} 10:00 22:00`));
    expect(days(['Mon-Fri 9:30 am to 7:30 pm'])).toEqual([1, 2, 3, 4, 5].map((d) => `${d} 09:30 19:30`));
  });
  it('knows a break in the middle of the day, and an evening after midnight', () => {
    expect(days(['Friday: 9:00 to 11:30, 14:00 to 20:00'])).toEqual(['5 09:00 11:30', '5 14:00 20:00']);
    expect(days(['Friday: 9:00 to 11:30 and 14:00 to 20:00'])).toEqual(['5 09:00 11:30', '5 14:00 20:00']);
    const list = readHours(['Every day: 10:00 to 01:00', 'Friday: 9:00 to 11:30, 14:00 to 20:00'])!, at = (day: number, h: number) => openNow(list, { day, at: h * 60 }).text;
    expect(at(2, 23)).toBe('Open now, until 01:00');
    expect(at(3, 0.5)).toBe('Open now, until 01:00');
    expect(at(3, 2)).toBe('Closed now. Opens today at 10:00');
    expect(at(5, 12)).toBe('Closed now. Opens today at 14:00');
    expect(at(5, 21)).toBe('Closed now. Opens tomorrow at 10:00');
    expect(sayHours(list)).toBe('Monday to Thursday 10:00 to 01:00, Friday 09:00 to 11:30 and 14:00 to 20:00, Saturday to Sunday 10:00 to 01:00');
    expect(sayHours(readHours(['Monday to Saturday: 9 to 8'])!)).toBe('Monday to Saturday 09:00 to 20:00, Sunday closed');
    expect(sayHours(readHours(['Daily 9 to 8'])!)).toBe('Every day 09:00 to 20:00');
  });
  it('says nothing when it is not sure: a wrong "open" is worse than none', () => {
    for (const lines of [['Most days'], ['Monday to Friday: morning'], ['Monday: 9:00 to 25:00'], ['Someday: 9:00 to 10:00'], ['Monday: 20:00 to 9:00'], ['Monday: 9:00 to 5:00'], ['Monday: 10:00 to 1:00'], ['Monday: 15:00 to 20:00, 9:00 to 13:00'], ['Weekdays: 9:00 to 20:00']]) expect(days(lines), lines[0]).toBeNull();
    expect(readHours(null)).toBeNull();
  });
  it('knows whether the shop is open, and when it opens again', () => {
    const list = readHours(['Monday to Saturday: 9:00 to 20:00'])!, at = (day: number, h: number) => openNow(list, { day, at: h * 60 });
    expect(at(1, 10)).toEqual({ open: true, text: 'Open now, until 20:00' });
    expect(at(1, 8).text).toBe('Closed now. Opens today at 09:00');
    expect(at(1, 20).text).toBe('Closed now. Opens tomorrow at 09:00');
    expect(at(6, 21).text).toBe('Closed now. Opens Monday at 09:00');
    expect(openNow(list, { day: 2, at: 600 }, true)).toMatchObject({ open: false, text: 'Closed today. Opens tomorrow at 09:00' });
  });
  it('goes by the clock in Lebanon', () => {
    expect(inLebanon(new Date('2026-12-31T22:30:00Z'))).toEqual({ day: 5, at: 30 });
  });
});

describe('how long somebody waited while the shop was open', () => {
  const week = readHours(['Monday to Saturday: 9:00 to 20:00'])!, at = (iso: string) => Date.parse(`${iso}+02:00`);
  it('does not count the night, a closed day or a day off', () => {
    // Saturday 19:00 until Monday 10:00: an hour on Saturday and an hour on Monday.
    expect(openMinutes(at('2027-01-09T19:00:00'), at('2027-01-11T10:00:00'), week)).toBe(120);
    expect(openMinutes(at('2027-01-09T19:00:00'), at('2027-01-11T10:00:00'), week, [{ on: '2027-01-11' }])).toBe(60);
    expect(openMinutes(at('2027-01-09T22:00:00'), at('2027-01-10T23:00:00'), week)).toBe(0);
  });
  it('without hours it counts the day, and a very old one is late in any case', () => {
    expect(openMinutes(at('2027-01-12T20:00:00'), at('2027-01-13T10:00:00'), null)).toBe(120);
    expect(openMinutes(at('2026-12-01T09:00:00'), at('2027-01-13T10:00:00'), week)).toBeGreaterThan(1200);
  });
});
