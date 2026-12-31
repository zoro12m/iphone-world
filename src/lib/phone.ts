/** The digits WhatsApp needs. Lebanese numbers written the local way ("70 123 456", "03 123 456") get the country code. */
export function fullNumber(phone: string): string {
  // "+961 03 123 456" is written often, and WhatsApp does not know it: after the country code the zero goes away.
  const digits = phone.replace(/\D/g, '').replace(/^00/, '').replace(/^9610/, '961');
  if (!digits) return '';
  const local = digits.replace(/^0/, '');
  return phone.trim().startsWith('+') || digits.startsWith('961') || local.length > 8 ? digits : `961${local}`;
}

/** A Lebanese number in the groups people say it in: 71 240 086. One that somebody already wrote in groups stays as it is. */
export const asSaid = (phone: string) => (/^\d{8}$/.test(phone) ? phone.replace(/^(\d\d)(\d{3})(\d{3})$/, '$1\u00a0$2\u00a0$3') : phone);
