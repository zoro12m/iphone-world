import { isPhone } from './kind';

export interface ReadyIphone { name: string; sizes: string[]; colours: { name: string; hex: string }[] }

/**
 * Every iPhone with the storage sizes and colours it is sold in, newest first, so staff tap them in the desk and type nothing.
 * Sizes and names of colours are Apple's: support.apple.com/108044 and the page "Tech Specs" of each model, read on 25 December 2026.
 * Apple's (PRODUCT)RED is "Red" here. The shades are ours, close enough for a dot next to the name, and staff can change them.
 * A new iPhone needs a line here and one in `repairModels`.
 */
const list: [names: string, sizes: string, colours: string][] = [
  ['iPhone 18 Pro Max, iPhone 18 Pro', '256GB 512GB 1TB 2TB', 'Black #232426, Silver #e6e7e8, Glacier #c3d3df, Burgundy #5b1f2b'],
  ['iPhone Duo', '256GB 512GB 1TB 2TB', 'Night sky #2a3248, Star white #f3f1ec'],
  ['iPhone 17 Pro Max', '256GB 512GB 1TB 2TB', 'Silver #e6e7e8, Cosmic orange #ee7a38, Deep blue #32374a'],
  ['iPhone 17 Pro', '256GB 512GB 1TB', 'Silver #e6e7e8, Cosmic orange #ee7a38, Deep blue #32374a'],
  ['iPhone Air', '256GB 512GB 1TB', 'Space black #232426, Cloud white #f4f4f1, Light gold #f0e4cf, Sky blue #cfdfea'],
  ['iPhone 17', '256GB 512GB', 'Black #2f3133, White #f5f5f3, Mist blue #96aed1, Sage #a9b689, Lavender #dfceea'],
  ['iPhone 17e', '256GB 512GB', 'Black #2f3133, White #f5f5f3, Soft pink #f1d7d6'],
  ['iPhone 16 Pro Max', '256GB 512GB 1TB', 'Black titanium #3c3c3d, White titanium #f2f1ed, Natural titanium #c2bcb2, Desert titanium #bfa48f'],
  ['iPhone 16 Pro', '128GB 256GB 512GB 1TB', 'Black titanium #3c3c3d, White titanium #f2f1ed, Natural titanium #c2bcb2, Desert titanium #bfa48f'],
  ['iPhone 16 Plus, iPhone 16', '128GB 256GB 512GB', 'Black #35393b, White #f7f7f5, Pink #f2adda, Teal #b0d4d2, Ultramarine #9aadf6'],
  ['iPhone 16e', '128GB 256GB 512GB', 'Black #35393b, White #f7f7f5'],
  ['iPhone 15 Pro Max', '256GB 512GB 1TB', 'Black titanium #3b3a3c, White titanium #f2f1ed, Blue titanium #4b5a78, Natural titanium #b8b2a7'],
  ['iPhone 15 Pro', '128GB 256GB 512GB 1TB', 'Black titanium #3b3a3c, White titanium #f2f1ed, Blue titanium #4b5a78, Natural titanium #b8b2a7'],
  ['iPhone 15 Plus, iPhone 15', '128GB 256GB 512GB', 'Black #35393b, Blue #d4e4ed, Green #cad4c5, Yellow #ede6c8, Pink #e3c8ca'],
  ['iPhone 14 Pro Max, iPhone 14 Pro', '128GB 256GB 512GB 1TB', 'Space black #403e3d, Silver #f0f2f2, Gold #f4e8ce, Deep purple #594f63'],
  ['iPhone 14 Plus, iPhone 14', '128GB 256GB 512GB', 'Midnight #222930, Starlight #faf6f2, Red #c4161c, Blue #a0b4c7, Purple #e6ddeb, Yellow #f9e479'],
  ['iPhone 13 Pro Max, iPhone 13 Pro', '128GB 256GB 512GB 1TB', 'Graphite #54524f, Gold #fae7cf, Silver #f1f2ed, Sierra blue #a7c1d9, Alpine green #576856'],
  ['iPhone 13, iPhone 13 mini', '128GB 256GB 512GB', 'Red #bf0013, Starlight #faf7f4, Midnight #232a31, Blue #447792, Pink #fae0d8, Green #394c38'],
  ['iPhone 12 Pro Max, iPhone 12 Pro', '128GB 256GB 512GB', 'Silver #e6e6e1, Graphite #52514d, Gold #fcebd3, Pacific blue #3c5a78'],
  ['iPhone 12, iPhone 12 mini', '64GB 128GB 256GB', 'Black #23262b, White #f4f2ec, Red #d82e2e, Green #d8efd5, Blue #023b63, Purple #b8afe6'],
  ['iPhone 11 Pro Max, iPhone 11 Pro', '64GB 256GB 512GB', 'Silver #ebebe3, Space grey #535150, Gold #fad7bd, Midnight green #4e5851'],
  ['iPhone 11', '64GB 128GB 256GB', 'Purple #d1cdda, Green #aee1cd, Yellow #ffe681, Black #1f2020, White #f4f2ec, Red #ba0c2e'],
  ['iPhone SE (3rd generation)', '64GB 128GB 256GB', 'Midnight #232a31, Starlight #faf7f4, Red #bf0013'],
  ['iPhone SE (2nd generation)', '64GB 128GB 256GB', 'Black #1f2020, White #f4f2ec, Red #ba0c2e'],
];

export const readyIphones: ReadyIphone[] = list.flatMap(([names, sizes, colours]) => names.split(', ').map((name) => ({
  name, sizes: sizes.split(' '), colours: colours.split(', ').map((c) => ({ name: c.slice(0, -8), hex: c.slice(-7) })),
})));

/** The ready iPhone in the name of a product: "iPhone 17 Pro, pre-owned" is an iPhone 17 Pro, and "iPhone 17 Pro case" is none. */
export const readyFor = (name: string): ReadyIphone | null =>
  !isPhone({ name_en: name }) ? null : readyIphones.filter((r) => name.trim().toLowerCase().startsWith(r.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0] ?? null;

/** "256 GB" and "256gb" are the same size, "Natural Titanium" and "Natural titanium" the same colour. */
export const plain = (name: string) => name.toLowerCase().replace(/\s/g, '');
