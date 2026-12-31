/** What a customer really wrote about the shop, as the owner typed it under Settings, with the customer's yes. */
export interface Review { name: string; stars: number; words: string; /** what it was about, for example "Repair" */ about: string }

/** As many as the home page can show without getting heavy. */
export const MOST_REVIEWS = 24;
export const WORDS = 280;

/** What the settings hold may be from an older version or half filled in. Only a review with a name and words counts. */
export function readReviews(value: unknown): Review[] {
  if (!Array.isArray(value)) return [];
  const text = (x: unknown, most: number) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ').slice(0, most) : '');
  return value.flatMap((r): Review[] => {
    if (!r || typeof r !== 'object') return [];
    const { name, stars, words, about } = r as Record<string, unknown>, one = { name: text(name, 60), stars: Math.min(5, Math.max(1, Math.round(Number(stars)) || 5)), words: text(words, WORDS), about: text(about, 40) };
    return one.name && one.words ? [one] : [];
  }).slice(0, MOST_REVIEWS);
}
