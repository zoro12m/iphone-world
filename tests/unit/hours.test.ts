import { describe, expect, it } from 'vitest';
import { clock, inLebanon, openNow, readHours } from '~/lib/hours';

const days = (lines: string[]) => readHours(lines)?.map((d) => `${d.day} ${clock(d.opens)} ${clock(d.closes)}`) ?? null;

describe('the opening hours as the owner types them', () => {
  it('reads what people write', () => {
    expect(days(['Monday to Saturday: 9:00 to 20:00', 'Sunday: closed'])).toEqual([1, 2, 3, 4, 5, 6].map((d) => `${d} 09:00 20:00`));
    expect(days(['Mon - Fri 9am - 8pm', 'Sat, Sun: 10 to 6'])).toEqual(['0 10:00 18:00', ...[1, 2, 3, 4, 5].map((d) => `${d} 09:00 20:00`), '6 10:00 18:00']);
    expect(days(['Every day: 10:00 - 22:00'])).toHaveLength(7);
  });
  it('says nothing when it is not sure: a wrong "open" is worse than none', () => {
    for (const lines of [['Most days'], ['Monday to Friday: morning'], ['Monday: 9:00 to 25:00'], ['Someday: 9:00 to 10:00'], ['Monday: 20:00 to 9:00']]) expect(days(lines), lines[0]).toBeNull();
    expect(readHours(null)).toBeNull();
  });
  it('knows whether the shop is open, and when it opens again', () => {
    const list = readHours(['Monday to Saturday: 9:00 to 20:00'])!, at = (day: number, h: number) => openNow(list, { day, at: h * 60 });
    expect(at(1, 10)).toEqual({ open: true, text: 'Open now, until 20:00' });
    expect(at(1, 8).text).toBe('Closed now. Opens today at 09:00');
    expect(at(1, 20).text).toBe('Closed now. Opens tomorrow at 09:00');
    expect(at(6, 21).text).toBe('Closed now. Opens Monday at 09:00');
    expect(openNow(list, { day: 2, at: 600 }, true)).toEqual({ open: false, text: 'Closed today. Opens tomorrow at 09:00' });
  });
  it('goes by the clock in Lebanon', () => {
    expect(inLebanon(new Date('2026-12-31T22:30:00Z'))).toEqual({ day: 5, at: 30 });
  });
});
