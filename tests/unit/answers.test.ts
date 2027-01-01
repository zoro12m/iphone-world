import { describe, expect, it } from 'vitest';
import { ANSWER, MOST_ANSWERS, readAnswers, suggested, topics } from '~/lib/answers';
import { MOST_DAYS_OFF, readDaysOff, sayDay } from '~/lib/day';
import { guides } from '~/lib/guides';
import { noVisit, openFacts, openFrom, openNow, readHours, type OpenFacts } from '~/lib/hours';

describe('the answers of the owner', () => {
  it('keeps only questions with an answer, each once, in the order they were saved', () => {
    const list = readAnswers([
      { id: 'whish', topic: 'payment', q: ' Can I pay with Whish? ', a: ' Yes. ', home: true }, { id: 'whish', topic: 'payment', q: 'Twice', a: 'No' }, { id: 'card', topic: 'payment', q: 'By card?', a: '   ' },
      { id: 'lira', topic: 'nothing', q: 'Lira?', a: 'Yes' }, { id: 'Bad id', topic: 'order', q: 'Q', a: 'A' }, null, 7, { id: 'own-1', topic: 'order', q: 'Mine?', a: 'x'.repeat(2000) },
    ]);
    expect(list).toEqual([{ id: 'whish', topic: 'payment', q: 'Can I pay with Whish?', a: 'Yes.', home: true }, { id: 'own-1', topic: 'order', q: 'Mine?', a: 'x'.repeat(ANSWER), home: false }]);
    expect(readAnswers('no')).toEqual([]);
    expect(readAnswers(Array.from({ length: 90 }, (_, i) => ({ id: `q-${i}`, topic: 'order', q: 'Question', a: 'Answer' })))).toHaveLength(MOST_ANSWERS);
  });
  it('suggests questions and never an answer', () => {
    expect(new Set(suggested.map((s) => s.id)).size).toBe(suggested.length);
    for (const s of suggested) { expect(topics.some((t) => t.slug === s.topic), s.id).toBe(true); expect(s.q.endsWith('?'), s.q).toBe(true); expect(s).not.toHaveProperty('a'); }
  });
});

describe('the guides', () => {
  it('name the page of Apple they follow, and promise nothing for the shop', () => {
    for (const g of guides) {
      expect(g.source.length, g.slug).toBeGreaterThan(0);
      for (const [, href] of g.source) expect(href).toMatch(/^https:\/\/support\.apple\.com\/en-us\/\d+$/);
      expect(JSON.stringify(g.steps), g.slug).not.toMatch(/\b(we|our|us)\b/i);
    }
  });
});

describe('days off', () => {
  it('reads the list, each day once and the first one first, and still knows the one day of before', () => {
    expect(readDaysOff([{ on: '2027-03-21', why: '' }, { on: '2027-03-20', why: ' Eid ' }, { on: '2027-03-20', why: 'Twice' }, { on: 'x' }, null])).toEqual([{ on: '2027-03-20', why: 'Eid' }, { on: '2027-03-21', why: '' }]);
    expect(readDaysOff(undefined, '2027-01-02')).toEqual([{ on: '2027-01-02', why: '' }]);
    // An empty list that was saved is a list: the old day does not come back.
    expect(readDaysOff([], '2027-01-02')).toEqual([]);
    expect(readDaysOff(Array.from({ length: 99 }, (_, i) => ({ on: new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10) })))).toHaveLength(MOST_DAYS_OFF);
    expect(sayDay('2027-03-20')).toBe('Saturday 20 March');
  });
  it('jumps over them when it says when the shop opens again', () => {
    const hours = readHours(['Monday to Saturday: 9:00 to 20:00'])!, off = (...days: number[]) => (ahead: number) => days.includes(ahead);
    // A Friday evening, and Saturday is a holiday: Sunday is closed anyway.
    expect(openNow(hours, { day: 5, at: 21 * 60 }, off(1)).text).toBe('Closed now. Opens Monday at 09:00');
    expect(openNow(hours, { day: 5, at: 10 * 60 }, off(0, 1)).text).toBe('Closed today. Opens Monday at 09:00');
    const facts = JSON.parse(openFacts(['Every day: 9:00 to 20:00'], [{ on: '2027-01-01' }, { on: '2027-01-02' }])!) as OpenFacts;
    expect(openFrom(facts, new Date('2027-01-01T10:00:00Z')).text).toBe('Closed today. Opens Sunday at 09:00');
    expect(openFrom(facts, new Date('2027-01-03T10:00:00Z')).open).toBe(true);
  });
  it('lets nobody ask for a repair on a day the shop is closed', () => {
    const shop = { hours: ['Monday to Saturday: 9:00 to 20:00'], daysOff: [{ on: '2027-03-20', why: 'Eid al-Fitr' }] };
    expect(noVisit(shop, '2027-03-20')).toBe('We are closed on Saturday 20 March for Eid al-Fitr. Choose another day.');
    expect(noVisit(shop, '2027-03-21')).toBe('We are closed on Sundays. Choose another day.');
    expect(noVisit(shop, '2027-03-22')).toBeNull();
    expect(noVisit({ hours: null, daysOff: [] }, '2027-03-21')).toBeNull();
  });
});
