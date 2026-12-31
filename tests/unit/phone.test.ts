import { expect, test } from 'vitest';
import { whatsappLink } from '../../src/config/shop';
import { fullNumber, phoneProblem, tidyPhone } from '../../src/lib/phone';

test('a Lebanese number reaches WhatsApp however it was written', () => {
  for (const written of ['03 123 456', '3123456', '+961 3 123 456', '+961 03 123 456', '00961 3 123456', '961-3-123456']) expect(fullNumber(written), written).toBe('9613123456');
  for (const written of ['70 123 456', '070123456', '+96170123456']) expect(fullNumber(written), written).toBe('96170123456');
  expect(fullNumber('+33 6 12 34 56 78')).toBe('33612345678');
  expect(fullNumber('call me')).toBe('');
});

test('a WhatsApp message arrives as it was written', () => {
  const text = 'Hello & welcome?\n2 x iPhone 15 Pro, 100% new #1\nمرحبا';
  const link = new URL(whatsappLink({ whatsapp: '9613123456' }, text)!);
  expect(link.origin + link.pathname).toBe('https://wa.me/9613123456');
  expect(link.searchParams.get('text')).toBe(text);
  expect(whatsappLink({ whatsapp: '' }, text)).toBeNull();
});

test('a number is taken however people write it', () => {
  for (const n of ['70 123 456', '71/123456', '76.123.456', '03-123456', '3123456', '٧٠١٢٣٤٥٦', '+961 70 123 456', '0096170123456', '06 123 456', '+33 6 12 34 56 78', '0033612345678', '(03) 123 456']) expect(phoneProblem(n), n).toBeNull();
  expect(tidyPhone('٧٠/١٢٣٤٥٦')).toBe('70 123456');
  expect(tidyPhone(' 76.123.456 ')).toBe('76 123 456');
});

test('a number nobody can call is asked for again, with what is wrong', () => {
  for (const [n, why] of [['7012345', /too short/], ['1234567', /too short|looks like/], ['0000000', /too short/], ['99999999', /looks like/], ['70 123 456 789', /too long/], ['+96170', /too short/], ['+33 1', /country code/], ['call me', /number we can call/], ['', /number we can call/], ['12345678901234567890', /too long/]] as [string, RegExp][]) expect(phoneProblem(n), n).toMatch(why);
});
