/** The names as the owner typed them under Website: one on each line, or with commas between them. No name counts twice, and one typed without any capital gets its first. */
export const brandsFrom = (text: string): string[] => {
  const names = text.split(/[\n,]/).map((n) => n.trim().replace(/\s+/g, ' ')).filter(Boolean);
  return names.filter((n, i) => names.findIndex((x) => x.toLowerCase() === n.toLowerCase()) === i).map((n) => (n === n.toLowerCase() ? n[0].toUpperCase() + n.slice(1) : n));
};

/**
 * How often the names follow each other until one round is as wide as the screen. The strip shows two rounds and moves by one, so
 * nobody sees where it starts again. A letter is about 0.58 of the size of the type wide, and `gap` is what stands between two names.
 */
export const rounds = (names: string[], screen: number, type: number, gap: number) => {
  const one = names.reduce((sum, n) => sum + n.length * type * 0.58 + gap, 0);
  const times = Math.max(1, Math.ceil(screen / (one * 0.8)));
  return { times, width: Math.round(one * times) };
};
