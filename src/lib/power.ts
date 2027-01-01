import { groupOf } from './kind';
import type { Product } from './types';

/**
 * The plug and the power of a charger or a cable, read from its name and its facts. A cable with the wrong end is what people send back most, so the
 * shop can be asked for one. A cable from USB-C to Lightning counts for both of its ends.
 */
const ends: [string, RegExp][] = [
  ['USB-C', /\b(?:usb|type)[\s-]*c\b/i], ['Lightning', /\blightning\b/i], ['MagSafe', /\bmag[\s-]*safe\b/i], ['USB-A', /\busb[\s-]*a\b/i], ['Micro USB', /\bmicro[\s-]*usb\b/i], ['Apple Watch', /\b(?:apple\s+)?watch\b/i],
];
export const plugNames = ends.map(([name]) => name);

type Facts = Pick<Product, 'name_en' | 'specs' | 'category' | 'compatible_models' | 'fits_all' | 'condition'>;
const facts = (p: Facts) => [p.name_en, ...(p.specs ?? []).map((s) => `${s.label} ${s.value}`)].join('. ');
const isPower = (p: Facts) => groupOf(p as Product) === 'power';

export const plugsOf = (p: Facts): string[] => { if (!isPower(p)) return []; const text = facts(p); return ends.filter(([, test]) => test.test(text)).map(([name]) => name); };
/** The most it gives, in watts, or 0 when nobody wrote it down. */
export const wattsOf = (p: Facts): number => (isPower(p) ? Math.max(0, ...[...facts(p).matchAll(/(\d{1,3}(?:\.\d+)?)\s*w(?:atts?)?\b/gi)].map((m) => Number(m[1]))) : 0);
