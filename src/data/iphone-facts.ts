/**
 * Four things about every iPhone that somebody notices on the first day: screen in inches, weight in grams, hours of video on one charge when the phone
 * is new, and what the cable looks like. All of it is what Apple says in its technical specifications (support.apple.com, "Tech Specs" of each model),
 * looked up on 29 December 2026. Where the version with a SIM tray and the one without it differ, the lower number stands here, so nobody is promised
 * too much. An iPhone that is not in the list is never compared: iPhone SE names three phones, and iPhone Duo has two screens.
 */
export interface Facts { inches: number; grams: number; hours: number; port: 'Lightning' | 'USB-C' }

const of = (port: Facts['port']) => (inches: number, grams: number, hours: number): Facts => ({ inches, grams, hours, port });
const c = of('USB-C'), l = of('Lightning');

export const iphoneFacts: Record<string, Facts> = {
  'iPhone 18 Pro Max': c(6.9, 249, 43), 'iPhone 18 Pro': c(6.3, 211, 34),
  'iPhone 17 Pro Max': c(6.9, 231, 37), 'iPhone 17 Pro': c(6.3, 204, 31), 'iPhone Air': c(6.5, 165, 27), 'iPhone 17': c(6.3, 177, 30), 'iPhone 17e': c(6.1, 169, 26),
  'iPhone 16 Pro Max': c(6.9, 227, 33), 'iPhone 16 Pro': c(6.3, 199, 27), 'iPhone 16 Plus': c(6.7, 199, 27), 'iPhone 16': c(6.1, 170, 22), 'iPhone 16e': c(6.1, 167, 26),
  'iPhone 15 Pro Max': c(6.7, 221, 29), 'iPhone 15 Pro': c(6.1, 187, 23), 'iPhone 15 Plus': c(6.7, 201, 26), 'iPhone 15': c(6.1, 171, 20),
  'iPhone 14 Pro Max': l(6.7, 240, 29), 'iPhone 14 Pro': l(6.1, 206, 23), 'iPhone 14 Plus': l(6.7, 203, 26), 'iPhone 14': l(6.1, 172, 20),
  'iPhone 13 Pro Max': l(6.7, 240, 28), 'iPhone 13 Pro': l(6.1, 204, 22), 'iPhone 13': l(6.1, 174, 19), 'iPhone 13 mini': l(5.4, 141, 17),
  'iPhone 12 Pro Max': l(6.7, 228, 20), 'iPhone 12 Pro': l(6.1, 189, 17), 'iPhone 12': l(6.1, 164, 17), 'iPhone 12 mini': l(5.4, 135, 15),
  'iPhone 11 Pro Max': l(6.5, 226, 20), 'iPhone 11 Pro': l(5.8, 188, 18), 'iPhone 11': l(6.1, 194, 17),
};
