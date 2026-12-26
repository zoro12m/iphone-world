import { expect, test } from 'vitest';
import { shopDay } from '../../src/lib/day';

test('the day of the shop changes at midnight in Beirut, in winter and in summer', () => {
  expect(shopDay(new Date('2026-12-26T21:59:59Z'))).toBe('2026-12-26');
  expect(shopDay(new Date('2026-12-26T22:00:00Z'))).toBe('2026-12-27');
  expect(shopDay(new Date('2026-07-26T20:59:59Z'))).toBe('2026-07-26');
  expect(shopDay(new Date('2026-07-26T21:00:00Z'))).toBe('2026-07-27');
});
