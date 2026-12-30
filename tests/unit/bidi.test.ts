import { expect, it } from 'vitest';
import { own } from '~/lib/bidi';

it('a name in Arabic keeps to itself, and every other name stays as it is', () => {
  expect(own('مؤسسة الشمال')).toBe('\u2068مؤسسة الشمال\u2069');
  expect(own('Rita (ريتا)')).toBe('\u2068Rita (ريتا)\u2069');
  for (const name of ['Beirut Mobile', 'Café 24', '35 x 2']) expect(own(name)).toBe(name);
  expect([own(null), own(undefined), own('')]).toEqual(['', '', '']);
});
