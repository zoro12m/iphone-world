/** Shared by the browser (live estimate) and the server (the estimate that gets stored). */
export const conditions = [
  { slug: 'flawless', name: 'Like new', what: 'No marks, everything works', factor: 1 },
  { slug: 'good', name: 'Good', what: 'Light marks, everything works', factor: 0.86 },
  { slug: 'worn', name: 'Worn', what: 'Deep scratches or dents, still works', factor: 0.68 },
  { slug: 'broken', name: 'Broken', what: 'Cracked glass or something not working', factor: 0.38 },
] as const;

export type Condition = (typeof conditions)[number]['slug'];

const batteryFactor: Record<string, number> = { '90+': 1, '80-89': 0.95, 'under-80': 0.86 };
export const batteries = [
  { slug: '90+', name: '90% or more' },
  { slug: '80-89', name: '80 to 89%' },
  { slug: 'under-80', name: 'Under 80%' },
  { slug: '', name: 'Not sure' },
];

/** A range, because the final offer is made after seeing the phone. */
export function estimate(base: number, condition: string, battery: string): { low: number; high: number } {
  const factor = (conditions.find((c) => c.slug === condition)?.factor ?? 0.5) * (batteryFactor[battery] ?? 0.93);
  const to5 = (n: number) => Math.max(0, Math.round(n / 5) * 5);
  const high = to5(base * factor);
  return { low: Math.min(high, to5(base * factor * 0.9)), high };
}
