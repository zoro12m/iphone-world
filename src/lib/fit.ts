import { repairModels } from '../config/services';
import { fitUnknown, isAccessory } from './kind';
import type { Product } from './types';

/** Every iPhone a customer can say they have, newest first. */
export const iphones: string[] = repairModels.filter((m) => m.startsWith('iPhone'));

/** "iPhone 17 Pro Max" and "iPhone 17e" belong to 17, "iPhone Air" to Air. */
export const familyOf = (model: string) => /\d+/.exec(model)?.[0] ?? model.replace('iPhone ', '');

/** The page with everything for one iPhone: "/iphone/13-pro". */
export const modelPage = (model: string) => `/iphone/${model.replace('iPhone ', '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`;

export const families = [...new Set(iphones.map(familyOf))].map((name) => ({ name, models: iphones.filter((m) => familyOf(m) === name) }));

/**
 * What an accessory fits, as the shop page reads it: "*" for every iPhone, the models between bars, or "?" when nobody has said.
 * Staff choose one of the three in the desk. `null` for a phone itself, and for everything else that is no accessory.
 */
export const fitsList = (p: Product): string | null =>
  !isAccessory(p) ? null : p.fits_all ? '*' : fitUnknown(p) ? '?' : `|${p.compatible_models.map((m) => m.trim().toLowerCase()).join('|')}|`;

/** The iPhone in a product's name: "iPhone 15 Pro, pre-owned" is an iPhone 15 Pro. */
export const modelOf = (name: string): string | null =>
  iphones.filter((m) => name.toLowerCase().startsWith(m.toLowerCase())).sort((a, b) => b.length - a.length)[0] ?? null;

/** Accessories for one iPhone: two made for it, then the best ones that fit every iPhone. Never one nobody checked. `ranked` has the best first. */
export function bestFor(ranked: Product[], model: string, n = 4): Product[] {
  const made = ranked.filter((p) => !p.fits_all && p.compatible_models.includes(model));
  const every = ranked.filter((p) => p.fits_all);
  return [...made.slice(0, 2), ...every, ...made.slice(2)].slice(0, n);
}

/** A long list of models in a few words: "iPhone 12 and later, except iPhone 16e". Lists that are not like that stay as they are. */
export function fitsText(models: string[]): string {
  const last = Math.max(...models.map((m) => iphones.indexOf(m)));
  const missing = iphones.slice(0, last + 1).filter((m) => !models.includes(m));
  const whole = last >= 0 && familyOf(iphones[last]) !== familyOf(iphones[last + 1] ?? '');
  if (models.length < 6 || !whole || missing.length > 2 || models.some((m) => !iphones.includes(m))) return models.join(', ');
  return `iPhone ${familyOf(iphones[last])} and later${missing.length ? `, except ${missing.join(' and ')}` : ''}`;
}
