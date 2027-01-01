import { expect, it } from 'vitest';
import { mapLink, noteParts } from '~/lib/spot';

it('makes a link of the place a customer added, and of nothing else', () => {
  expect(noteParts(`Call first\n${mapLink('34.43670,35.83440')}`)).toEqual({ text: 'Call first', map: 'https://maps.google.com/?q=34.43670,35.83440' });
  expect(noteParts(mapLink('-34.4,-5.8'))).toEqual({ text: '', map: 'https://maps.google.com/?q=-34.4,-5.8' });
  for (const note of ['', 'Call first', 'Map: https://evil.example/?q=34.4,35.8', 'Map: https://maps.google.com/?q=34.4,35.8&x=1', `${mapLink('34.4,35.8')}\nthen more`, 'Map: javascript:alert(1)']) expect(noteParts(note)).toEqual({ text: note, map: null });
});
