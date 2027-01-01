/** Digits a keyboard in Arabic or Persian writes, as the ones everybody can read. */
export const plainDigits = (text: string) => text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) & 15));

/** The digits WhatsApp needs. Lebanese numbers written the local way ("70 123 456", "03 123 456") get the country code. */
export function fullNumber(phone: string): string {
  // "+961 03 123 456" is written often, and WhatsApp does not know it: after the country code the zero goes away.
  const digits = phone.replace(/\D/g, '').replace(/^00/, '').replace(/^9610/, '961');
  if (!digits) return '';
  const local = digits.replace(/^0/, '');
  return phone.trim().startsWith('+') || digits.startsWith('961') || local.length > 8 ? digits : `961${local}`;
}

/** One number however it was written, the way `normalize_phone` in the database reads it: "+961 3 123 456" and "03 123 456" are both 3123456. */
export const phoneKey = (phone: string) => plainDigits(phone).replace(/\D/g, '').replace(/^(00)?961/, '').replace(/^0+/, '');

/** A Lebanese number in the groups people say it in: 71 240 086. One that somebody already wrote in groups stays as it is. */
export const asSaid = (phone: string) => (/^\d{8}$/.test(phone) ? phone.replace(/^(\d\d)(\d{3})(\d{3})$/, '$1\u00a0$2\u00a0$3') : phone);

/** A number the way it is kept: digits everybody can read, and a space where somebody wrote a slash or a dot. */
export const tidyPhone = (phone: string) => plainDigits(phone).replace(/[./\\\u2010-\u2015\u066b]+/g, ' ').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();

/**
 * What is wrong with a number, or nothing. The same words in the browser, before anything is sent, and on the server. A number with a digit too few
 * was taken before, and the shop could not call anybody. Lebanese mobiles have eight digits (70 123 456), or seven behind the zero (03 123 456), like the
 * lines of a house (06 123 456). A number from anywhere else says its country first.
 */
export function phoneProblem(phone: string): string | null {
  const text = tidyPhone(phone), digits = text.replace(/\D/g, '');
  if (digits.length < 3 || !/^[+\d(][\d\s()+-]*$/.test(text)) return 'Enter a phone number we can call.';
  const abroad = /^(\+|00\s?[1-9])/.test(text) && !/^(00)?961/.test(digits);
  if (abroad) return /^(00)?[1-9]\d{7,14}$/.test(digits) ? null : 'Check the number after the country code.';
  const coded = /^(00)?961/.test(digits), rest = coded ? digits.replace(/^(00)?961/, '') : digits, local = rest.replace(/^0/, '');
  if (/^(7|8)\d{7}$/.test(local) || /^3\d{6}$/.test(local) || ((coded || rest !== local) && /^[14-9]\d{6}$/.test(local) && !/^(\d)\1+$/.test(local))) return null;
  if (local.length < 8) return 'This number is too short. A mobile number looks like 70 123 456 or 03 123 456.';
  return local.length > 8 ? 'This number is too long. For a number from another country, start with + and its code.' : 'A mobile number looks like 70 123 456 or 03 123 456.';
}
