/** The digits WhatsApp needs. Lebanese numbers written the local way ("70 123 456", "03 123 456") get the country code. */
export function fullNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  if (!digits) return '';
  return phone.trim().startsWith('+') || digits.startsWith('961') || digits.length > 8 ? digits : `961${digits.replace(/^0/, '')}`;
}
