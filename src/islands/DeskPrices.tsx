import { repairModels, repairs } from '~/config/services';
import type { DeskData, Save } from './Desk';
import { useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { Note, useSubmit } from './ui';

export interface DeskZone { id: number; name_en: string; fee: number; eta_en: string; active: boolean }

const num = (v: string) => (v.trim() === '' ? null : Number(v));

/** One editable cell. It saves when you leave it, and says so. */
function Cell({ label, value, onSave }: { label: string; value: number | null; onSave(v: number | null): Promise<void> }) {
  const [text, setText] = useState(value == null ? '' : String(Number(value)));
  const { busy, message, run } = useSubmit();
  const [saved, setSaved] = useState(false);
  const blur = () => {
    const next = num(text);
    if (next === (value == null ? null : Number(value)) || Number.isNaN(next)) return;
    void run(async () => { await onSave(next); setSaved(true); setTimeout(() => setSaved(false), 1600); });
  };
  return <td data-state={message ? 'bad' : busy ? 'busy' : saved ? 'saved' : undefined}><input aria-label={label} type="number" min="0" step="any" inputMode="decimal" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} onBlur={blur} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />{message && <small role="alert">{message}</small>}{saved && <small role="status">Saved</small>}</td>;
}

export default function Prices({ data, save }: { data: DeskData; save: Save }) {
  const [models, setModels] = useState<string[]>([]);
  const rows = [...new Set([...data.repairPrices.map((p) => p.model), ...models])];
  const price = new Map(data.repairPrices.map((p) => [`${p.model}|${p.service}`, p]));
  return (
    <div class="dk-prices">
      <section>
        <h2>Repairs</h2><p>Leave a box empty and customers see "After a check". A price saves when you leave the box.</p>
        <div class="dk-scroll"><table><thead><tr><th scope="col">Model</th>{repairs.map((r) => <th scope="col" key={r.slug}>{r.name}</th>)}</tr></thead>
          <tbody>{rows.map((m) => <tr key={m}><th scope="row">{m}</th>{repairs.map((r) => { const p = price.get(`${m}|${r.slug}`); return <Cell key={`${r.slug}${p?.price}`} label={`${r.name}, ${m}`} value={p ? Number(p.price) : null} onSave={(v) => save({ type: 'repair_price', model: m, service: r.slug, price: v, minutes: p?.minutes ?? null })} />; })}</tr>)}</tbody></table></div>
        <label class="field dk-pick"><span>Add a model</span><select value="" onChange={(e) => { const m = (e.target as HTMLSelectElement).value; if (m) setModels([...models, m]); }}><option value="">Choose a model</option>{repairModels.filter((m) => !rows.includes(m) && m !== 'Another device').map((m) => <option key={m}>{m}</option>)}</select></label>
      </section>
      <section>
        <h2>Trade-in values</h2><p>What you pay for a phone in like-new condition. The site lowers it for wear. Empty a box to take that phone off the list.</p>
        <table><thead><tr><th scope="col">Phone</th><th scope="col">Value in $</th></tr></thead><tbody>{data.tradeInValues.map((t) => <tr key={t.model + t.storage}><th scope="row">{t.model}, {t.storage}</th><Cell label={`${t.model}, ${t.storage}`} value={Number(t.value)} onSave={(v) => save({ type: 'trade_in_value', model: t.model, storage: t.storage, value: v })} /></tr>)}</tbody></table>
        <AddLine fields={[['model', 'Model', 'iPhone 17'], ['storage', 'Storage', '256GB'], ['value', 'Value in $', '500']]} label="Add phone" onAdd={(v) => save({ type: 'trade_in_value', model: v.model, storage: v.storage, value: num(v.value) ?? 0 })} />
      </section>
      <section>
        <h2>Delivery areas</h2>
        <table><thead><tr><th scope="col">Area</th><th scope="col">Fee in $</th><th scope="col">Time</th><th scope="col">Offered</th></tr></thead><tbody>{data.zones.map((z) => <tr key={z.id}><th scope="row">{z.name_en}</th><Cell label={`Fee, ${z.name_en}`} value={Number(z.fee)} onSave={(v) => save({ type: 'zone', ...z, fee: v ?? 0 })} /><td>{z.eta_en}</td><td><input type="checkbox" aria-label={`Offer ${z.name_en}`} checked={z.active} onChange={() => void save({ type: 'zone', ...z, fee: Number(z.fee), active: !z.active })} /></td></tr>)}</tbody></table>
        <AddLine fields={[['name', 'Area', 'North'], ['fee', 'Fee in $', '4'], ['eta', 'Time', '2 to 3 days']]} label="Add area" onAdd={(v) => save({ type: 'zone', id: null, name_en: v.name, fee: num(v.fee) ?? 0, eta_en: v.eta, active: true })} />
      </section>
    </div>
  );
}

function AddLine({ fields, label, onAdd }: { fields: [string, string, string][]; label: string; onAdd(v: Record<string, string>): Promise<void> }) {
  const { busy, message, form, run } = useSubmit();
  return (
    <form method="post" class="dk-addline" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(form.current!)) as Record<string, string>; void run(async () => { if (Object.values(v).some((x) => !x.trim())) throw new SendError('Fill in every box.', 'form'); await onAdd(v); form.current?.reset(); }); }}>
      {fields.map(([name, text, hint]) => <label class="field" key={name}><span>{text}</span><input name={name} placeholder={hint} /></label>)}
      <button class="btn small" disabled={busy}>{label}</button>{message && <Note>{message}</Note>}
    </form>
  );
}
