import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { describe } from '~/lib/describe';
import { isPhone } from '~/lib/kind';
import { money } from '~/lib/money';
import { shotNames, shots } from '~/lib/proof';
import { Picker } from './DeskScan';
import { linkTo, nameOf, type DeskProduct, type Part } from './desk-types';
import type { Draft } from './DeskProducts';
import { gridRows, PieceGrid } from './Pieces';
import { niceDate, niceTime, Note } from './ui';

/** Parts of the form of a product that only some products need. Each says in one line what it is for, and stays small until somebody uses it. */
interface Of { d: Draft; set(patch: Partial<Draft>): void }

/** A first description out of what is typed already. Nothing is made up. */
export function FirstWords({ d, set }: Of) {
  const text = d.description_en.trim() ? '' : describe({ ...d, storage_options: d.sizes.map((s) => s.size.trim()), colors: d.colors, compatible_models: d.fits.split(',').map((m) => m.trim()).filter(Boolean) });
  return text ? <button class="link dk-write" type="button" onClick={() => set({ description_en: text })}>Write it from what is typed here</button> : null;
}

/** How few are too few, for each size and colour. Behind one line: most products need only the one number above it. */
export function TooFew({ d, set }: Of) {
  const [open, setOpen] = useState(Object.values(d.few).some((v) => v.trim()));
  const sizes = d.sizes.filter((s) => s.size.trim()), colors = d.colors.filter((c) => c.name.trim());
  if (Math.max(1, sizes.length) * Math.max(1, colors.length) < 2) return null;
  if (!open) return <button class="link" type="button" onClick={() => setOpen(true)}>Running low for each size and colour</button>;
  return (
    <fieldset><legend class="label">Running low for each size and colour</legend><p class="soft">When one of them is down to its number, it is on the list "Running low" and on "What to buy". Empty: only the number above counts.</p>
      <PieceGrid name="few" rows={gridRows(sizes.map((s) => ({ id: String(s.line), name: s.size.trim() })), colors.map((c) => ({ id: String(c.line), name: c.name.trim(), hex: c.hex })))} values={d.few} onValue={(k, v) => set({ few: { ...d.few, [k]: v } })} />
    </fieldset>
  );
}

/** What was looked at on this phone, out of the list of the shop. Customers see what is ticked. */
export function Checked({ d, set, data }: Of & { data: Part['data'] }) {
  const all = data.settings.usedChecks.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!all.length) return <p class="soft">What do you look at on every pre-owned phone? <a class="link" href={linkTo('Settings', 'checks')}>Write your list once</a>, and tick it here for each one.</p>;
  const some = d.checks.filter((c) => all.includes(c));
  return (
    <fieldset class="dk-checks"><legend class="label">You checked</legend>
      <div>{all.map((c) => <label class="dk-check" key={c}><input type="checkbox" checked={d.checks.includes(c)} onChange={() => set({ checks: d.checks.includes(c) ? d.checks.filter((x) => x !== c) : [...d.checks, c] })} />{c}</label>)}</div>
      {some.length < all.length && <button class="link" type="button" onClick={() => set({ checks: all })}>All of them are done</button>}
    </fieldset>
  );
}

/** Which photos a buyer of a pre-owned phone still misses. */
export function MissingShots({ d }: { d: Draft }) {
  const left = shots.filter((s) => !d.images.some((i) => i.shows === s)).map((s) => shotNames[s].toLowerCase());
  return <p class="soft">{left.length ? `Say under each photo what it shows. Buyers still want to see: ${left.join(', ')}. The last two are pages in its settings, without a serial number on them.` : 'You show everything a buyer wants to see.'}</p>;
}

/** Details most buyers of a phone ask for, with an example of an answer. The answer is always what somebody types. */
const usual: [string, string, boolean | null][] = [
  ['In the box', 'Phone, cable and papers', false], ['SIM', 'Nano SIM and eSIM', null], ['Region', 'The country it was made for', null], ['Works with touch and Alfa', 'Yes, we tried both', null],
  ['Warranty given by', 'The shop, or Apple', null], ['Find My', 'Off, ready for your account', true],
];
export const usualHelp = (label: string) => usual.find(([l]) => l === label)?.[1];
export function UsualDetails({ d, set }: Of) {
  const used = d.condition !== 'new', left = usual.filter(([label, , only]) => (only === null || only === used) && !d.specs.some((s) => s.label.trim() === label));
  if (!left.length) return null;
  return <div class="dk-usual"><p class="soft">Buyers often ask for these. Tap one and type the answer.</p><div class="choices">{left.map(([label]) => <button class="btn small quiet" type="button" key={label} onClick={() => set({ specs: [...d.specs, { label, value: '' }] })}>{label}</button>)}</div></div>;
}

/** What stands next to it in the shop. The owner knows best what sells together. */
export function GoesWith({ d, set, products }: Of & { products: DeskProduct[] }) {
  const chosen = d.goes_with.flatMap((id) => products.find((p) => p.id === id) ?? []);
  return (
    <fieldset><legend class="label">Goes with it</legend>
      <p class="soft">{chosen.length ? 'The first two stand right under its price.' : `Two of them stand right under its price. Choose none, and the shop ${isPhone(d) ? 'takes accessories that fit this iPhone' : 'shows none'}.`}</p>
      {chosen.length > 0 && <ul class="dk-with">{chosen.map((p) => <li key={p.id}><span>{nameOf(p)}<small>{p.active ? (p.stock ? money(Number(p.price)) : 'Sold out, so it is left out for now') : 'Hidden, so it is left out for now'}</small></span><button class="link" type="button" aria-label={`Take out ${nameOf(p)}`} onClick={() => set({ goes_with: d.goes_with.filter((id) => id !== p.id) })}>Take out</button></li>)}</ul>}
      {d.goes_with.length < 6 && <Picker products={products.filter((p) => p.id !== d.id && p.active && !d.goes_with.includes(p.id))} label="Add something that goes with it" side={(p) => (p.stock ? money(Number(p.price)) : 'Sold out')} onPick={(p) => set({ goes_with: [...d.goes_with, p.id] })} />}
    </fieldset>
  );
}

interface Price { price: number; compare_at: number | null; sizes: Record<string, number> }
interface Before { id: number; at: string; by_name: string | null; why: 'edited' | 'many' | 'offer' | 'offer_over'; before: Price; after: Price }
const why = { edited: '', many: 'with many others', offer: 'an offer', offer_over: 'the offer was over' };
const sizesOf = (p: Price) => Object.entries(p.sizes).map(([size, price]) => `${size} ${money(Number(price))}`).join(', ');
/** Every price it had, and who changed it. Looked up when somebody opens it. */
export function PricesBefore({ id }: { id: number }) {
  const [open, setOpen] = useState(false), [rows, setRows] = useState<Before[] | null>(null), [problem, setProblem] = useState('');
  useEffect(() => { if (open && !rows) send<Before[]>(`staff/prices?product=${id}`).then(setRows, (e: SendError) => setProblem(e.message)); }, [open]);
  return (
    <details class="dk-fold" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}><summary>Prices before</summary>
      {problem ? <Note>{problem}</Note> : !rows ? <p class="soft" role="status">Looking them up</p> : !rows.length ? <p class="soft">Its price never changed since 1 January 2027, when the desk began to write this down.</p>
        : <ul class="dk-sum">{rows.map((r) => <li key={r.id}><span>{niceTime(r.at)}<small>{[r.by_name, why[r.why]].filter(Boolean).join(', ')}</small>{JSON.stringify(r.before.sizes) !== JSON.stringify(r.after.sizes) && <small>{[sizesOf(r.before) || 'One price for every size', sizesOf(r.after) || 'one price for every size'].join(', then ')}</small>}</span><span class="num"><s>{money(Number(r.before.price))}</s> {money(Number(r.after.price))}</span></li>)}</ul>}
    </details>
  );
}

/** When something that is hidden goes up by itself, and a word for what was never here. */
export function Later({ d, set, gone }: Of & { /** There is none of it. */ gone: boolean }) {
  return (
    <>
      {gone && !d.preorder && <label class="dk-check"><input type="checkbox" checked={d.coming} onChange={() => set({ coming: !d.coming, ...(!d.coming && d.id === null ? { stock: '0' } : {}) })} /><span>Coming soon<small>It says so instead of "Sold out", and people can leave their number. It ends with the first piece that comes in.</small></span></label>}
      {(d.preorder || (d.coming && gone)) && <label class="field"><span>When does it arrive? (optional)</span><input maxLength={60} placeholder="End of January" value={d.arrives} onInput={(e) => set({ arrives: (e.target as HTMLInputElement).value })} /><span class="hint">Customers read this{d.preorder ? ' before they order' : ''}. Leave it empty if you do not know.</span></label>}
      {!d.active && !d.archived_at && <label class="field"><span>Show it by itself from (optional)</span><input type="datetime-local" value={d.shows_at} onInput={(e) => set({ shows_at: (e.target as HTMLInputElement).value })} /><span class="hint">It goes up within 15 minutes of that time{d.shows_at && Number.isFinite(Date.parse(d.shows_at)) ? `, on ${niceDate(new Date(d.shows_at).toISOString())}` : ''}.</span></label>}
    </>
  );
}
