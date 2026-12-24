import type { Shop } from '~/config/shop';
import type { Product } from './types';

/** What the shop promises, in its own words. Whatever staff have not filled in is left out, never guessed. */
export interface Term { name: string; text: string[] }
const term = (name: string, text: string[] | null): Term[] => (text?.length ? [{ name, text }] : []);

export const productTerms = ({ terms: t }: Pick<Shop, 'terms'>, condition: Product['condition']): Term[] =>
  [...term('Warranty', condition === 'new' ? t.warrantyNew : t.warrantyUsed), ...term('If you want to give it back', t.returns)];

/** For a bag: only the warranties of what is in it. */
export const bagTerms = ({ terms: t }: Pick<Shop, 'terms'>, conditions: Product['condition'][]): Term[] => {
  const used = conditions.some((c) => c !== 'new'), fresh = conditions.includes('new');
  return [...(fresh ? term(used ? 'Warranty on new products' : 'Warranty', t.warrantyNew) : []), ...(used ? term(fresh ? 'Warranty on pre-owned phones' : 'Warranty', t.warrantyUsed) : []), ...term('If you want to give something back', t.returns)];
};

export const repairTerms = ({ terms: t }: Pick<Shop, 'terms'>): Term[] => term('Warranty on repairs', t.warrantyRepair);
