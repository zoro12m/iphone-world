import { listed, unlisted } from '~/lib/pieces';
import type { DeskProduct } from './desk-types';
import { looseName } from './desk-types';

interface Named { id: string; name: string; hex?: string }
interface Row { id: string; name: string; hex?: string; cells: { key: string; name: string; label: string; now?: number }[] }
const none: Named[] = [{ id: '', name: '' }];

/** One row for each colour, with a cell for each size. `now` is how many there are already. */
export const gridRows = (sizes: Named[], colors: Named[], now?: (size: string, color: string) => number): Row[] =>
  (colors.length ? colors : none).map((c) => ({
    ...c, cells: (sizes.length ? sizes : none).map((s) => ({ key: `${s.id}|${c.id}`, name: s.name, label: [s.name, c.name].filter(Boolean).join(', '), now: now?.(s.id, c.id) })),
  }));

/** A number to type for every size and colour. */
export const PieceGrid = ({ rows, values, onValue, wrong, name = 'pieces' }: { rows: Row[]; name?: string; values: Record<string, string>; onValue(key: string, value: string): void; wrong?: boolean }) => (
  <ul class="dk-cells">
    {rows.map((r) => (
      <li key={r.id}>
        {r.name && <span class="dk-tone">{r.hex && <i style={`background:${r.hex}`} />}{r.name}</span>}
        <div>{r.cells.map((c) => (
          <label key={c.key}><span aria-hidden="true">{c.name || 'Pieces'}</span>
            <input name={name} type="number" min="0" step="1" inputMode="numeric" aria-label={c.label} aria-invalid={wrong ? 'true' : undefined} value={values[c.key] ?? ''} onInput={(e) => onValue(c.key, (e.target as HTMLInputElement).value)} />
            {c.now !== undefined && <small class="num">{c.now} now</small>}</label>
        ))}</div>
      </li>
    ))}
  </ul>
);

/** What is on the shelf of each colour and size, in a line under the product. Products with nothing to choose do not need it. */
export function Shelf({ product: p }: { product: DeskProduct }) {
  const all = listed(p), loose = unlisted(p);
  if (p.preorder || all.length + loose.length < 2) return null;
  const tones = p.colors.length ? p.colors : [{ name: '', hex: '' }];
  return (
    <ul class="dk-shelf">
      {tones.map((c) => (
        <li key={c.name}>{c.name && <span class="dk-tone"><i style={`background:${c.hex}`} />{c.name}</span>}
          {all.filter((x) => x.color === c.name).map((x) => <span key={x.storage} data-gone={!x.stock || undefined}>{x.storage} <b class="num">{x.stock}</b></span>)}</li>
      ))}
      {loose.map((x) => <li key={`${x.storage}|${x.color}`} data-loose><span>{looseName(p, x)} <b class="num">{x.stock}</b></span></li>)}
    </ul>
  );
}
