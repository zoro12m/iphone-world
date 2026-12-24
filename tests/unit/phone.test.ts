import { expect, test } from 'vitest';
import { whatsappLink } from '../../src/config/shop';
import { fullNumber } from '../../src/lib/phone';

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
