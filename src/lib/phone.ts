/** The digits WhatsApp needs. Lebanese numbers written the local way ("70 123 456", "03 123 456") get the country code. */
export function fullNumber(phone: string): string {
  // "+961 03 123 456" is written often, and WhatsApp does not know it: after the country code the zero goes away.
  const digits = phone.replace(/\D/g, '').replace(/^00/, '').replace(/^9610/, '961');
  if (!digits) return '';
  const local = digits.replace(/^0/, '');
  return phone.trim().startsWith('+') || digits.startsWith('961') || local.length > 8 ? digits : `961${local}`;
}
