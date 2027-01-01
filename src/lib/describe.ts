import { fitsText, modelOf } from './fit';
import { kindOf } from './kind';
import { proofLabels, proofValue } from './proof';

interface Known { name_en: string; brand: string; condition: string; storage_options: string[]; colors: { name: string }[]; specs: { label: string; value: string }[]; compatible_models: string[]; fits_all: boolean }
const list = (names: string[], last = 'and') => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${last} ${names.at(-1)}`);
const line = (text: string) => { const t = text.trim(); return !t ? '' : /[.!?]$/.test(t) ? t : `${t}.`; };

/** A first description out of what is typed in the form already, and out of nothing else. Staff read it and change it. */
export function describe(p: Known): string {
  const name = p.name_en.trim();
  if (!name) return '';
  const used = p.condition !== 'new', phone = kindOf(name) === 'phone';
  const state = p.condition === 'used' ? 'Pre-owned' : p.condition === 'refurbished' ? 'Refurbished' : 'New';
  // "iPhone 13 Pro, pre-owned" says it already.
  const first = `${new RegExp(state, 'i').test(name) ? '' : `${state} `}${name}${p.brand && !phone && !name.toLowerCase().includes(p.brand.toLowerCase()) ? ` by ${p.brand}` : ''}`;
  const sizes = p.storage_options.filter(Boolean), colors = p.colors.map((c) => c.name).filter(Boolean);
  const facts = used ? proofLabels.filter((l) => l !== 'Checked on').map((l) => [l, proofValue(p, l)] as const).filter(([, v]) => v) : [];
  const more = p.specs.filter((s) => s.label.trim() && s.value.trim() && !(proofLabels as readonly string[]).includes(s.label) || (!used && s.label === 'In the box' && s.value.trim()));
  return [
    line([first, sizes.length && list(sizes, 'or'), colors.length && `in ${list(colors, 'or')}`].filter(Boolean).join(', ')),
    ...facts.map(([label, value]) => line(`${label}: ${value}`)),
    ...more.slice(0, 4).map((s) => line(`${s.label.trim()}: ${s.value}`)),
    !phone && p.fits_all ? 'Fits every iPhone.' : !phone && p.compatible_models.length ? line(`Made for ${p.compatible_models.every((m) => modelOf(m)) ? fitsText(p.compatible_models) : list(p.compatible_models)}`) : '',
  ].filter(Boolean).join(' ');
}
