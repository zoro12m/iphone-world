/** Families of colours, so "Blue" finds Sierra blue, Pacific blue and Blue titanium. The hex is only used when the name says nothing. */
export const colourFamilies = [
  { name: 'Black', hex: '#26282b', words: /black|midnight(?! green)|graphite|onyx/ },
  { name: 'White', hex: '#f4f2ec', words: /white|starlight|silver|cloud/ },
  { name: 'Grey', hex: '#8d9093', words: /gr[ae]y/ },
  { name: 'Natural', hex: '#bdb5a8', words: /natural|desert|sand|beige/ },
  { name: 'Pink', hex: '#efb9bf', words: /pink|rose/ },
  { name: 'Red', hex: '#b5202b', words: /\bred\b/ },
  { name: 'Orange', hex: '#e8773a', words: /orange|coral/ },
  { name: 'Gold', hex: '#d9b98a', words: /gold/ },
  { name: 'Yellow', hex: '#e8d96a', words: /yellow/ },
  { name: 'Green', hex: '#5d7f63', words: /green|teal|mint|sage/ },
  { name: 'Blue', hex: '#55779c', words: /blue|ultramarine/ },
  { name: 'Purple', hex: '#8b7aa5', words: /purple|lavender|violet/ },
] as const;

export function colourFamily(name: string, hex = ''): string {
  const n = name.toLowerCase();
  const said = colourFamilies.find((f) => f.words.test(n));
  if (said) return said.name;
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  if (!name || [r, g, b].some(Number.isNaN)) return '';
  const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 2, strength = max - min;
  if (light < 0.2) return 'Black';
  if (strength < 0.09) return light > 0.82 ? 'White' : 'Grey';
  const hue = 60 * (max === r ? ((g - b) / strength + 6) % 6 : max === g ? (b - r) / strength + 2 : (r - g) / strength + 4);
  if (hue < 15 || hue >= 345) return light > 0.7 ? 'Pink' : 'Red';
  return hue < 40 ? 'Orange' : hue < 70 ? 'Yellow' : hue < 170 ? 'Green' : hue < 255 ? 'Blue' : hue < 310 ? 'Purple' : 'Pink';
}
