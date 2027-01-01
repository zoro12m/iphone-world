import { useEffect, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { repairModels, repairs } from '~/config/services';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { ask, attempt, say, sure } from './desk-parts';
import type { Part, Promo } from './desk-types';
import { Field, niceDate, Note, useSubmit, values } from './ui';

const num = (v: string) => (v.trim() === '' ? null : Number(v));

/** One editable box in a table. It saves when you leave it, and says so. */
function Box({ label, now, words, onSave }: { label: string; now: string; /** Text, not a number. */ words?: boolean; onSave(text: string): Promise<void> }) {
  const [text, setText] = useState(now);
  const { busy, message, run } = useSubmit();
  const [saved, setSaved] = useState(false);
  // A colleague can change it too. What somebody is typing here stays.
  const was = useRef(now);
  useEffect(() => { if (text === was.current) setText(now); was.current = now; }, [now]);
  const box = useRef<HTMLInputElement>(null);
  // Somebody can change it once more while the first change is on its way. That one goes next.
  const again = useRef(false);
  useEffect(() => { if (!busy && again.current) { again.current = false; keep(); } }, [busy]);
  const keep = () => {
    if (busy) { again.current = true; return; }
    // A sign that is no number reads as an empty box, and an empty box takes the price away. Whoever goes on while they type has left the box already: what it held is still saved.
    const odd = box.current?.validity.badInput ?? false;
    const same = words ? text.trim() === now : num(text) === num(now);
    if (same && !odd && !message) return;
    void run(async () => {
      if (odd) throw new SendError('Enter a number.', 'form');
      if (same) return;
      await onSave(text.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 1600);
    });
  };
  return <td data-state={message ? 'bad' : busy ? 'busy' : saved ? 'saved' : undefined}><input ref={box} aria-label={label} {...(words ? { type: 'text' as const, maxLength: 60 } : amounts)} value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} onBlur={keep} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />{message && <small role="alert">{message}</small>}{saved && <small role="status">Saved</small>}</td>;
}
const Cell = ({ label, value, onSave }: { label: string; value: number | null; onSave(v: number | null): Promise<void> }) => <Box label={label} now={value == null ? '' : String(Number(value))} onSave={(text) => onSave(num(text))} />;

export function RepairPrices({ data, save }: Part) {
  const [models, setModels] = useState<string[]>([]);
  const rows = [...new Set([...data.repairPrices.map((p) => p.model), ...models])];
  const price = new Map(data.repairPrices.map((p) => [`${p.model}|${p.service}`, p]));
  return (
    <section>
      <h2>Repair prices</h2><p>Leave a box empty and customers see "After a check". A price saves when you leave the box.</p>
      {rows.length > 0 && <div class="dk-scroll"><table class="dk-even"><thead><tr><th scope="col">Model</th>{repairs.map((r) => <th scope="col" key={r.slug}>{r.name}</th>)}</tr></thead>
      <tbody>{rows.map((m) => <tr key={m}><th scope="row">{m}</th>{repairs.map((r) => { const p = price.get(`${m}|${r.slug}`); return <Cell key={r.slug} label={`${r.name}, ${m}`} value={p ? Number(p.price) : null} onSave={(v) => save({ type: 'repair_price', model: m, service: r.slug, price: v, minutes: p?.minutes ?? null })} />; })}</tr>)}</tbody></table></div>}
      <label class="field dk-pick"><span>Add a model</span><select value="" onChange={(e) => { const m = (e.target as HTMLSelectElement).value; if (m) setModels([...models, m]); }}><option value="">Choose a model</option>{repairModels.filter((m) => !rows.includes(m) && m !== 'Another device').map((m) => <option key={m}>{m}</option>)}</select></label>
    </section>
  );
}

export const TradeInValues = ({ data, save }: Part) => (
    <section>
      <h2>Trade-in values</h2><p>What you pay for a phone in like-new condition. The site lowers it for wear. Empty a box to take that phone off the list.</p>
      {data.tradeInValues.length > 0 && <table><thead><tr><th scope="col">Phone</th><th scope="col">Value in $</th></tr></thead><tbody>{data.tradeInValues.map((t) => <tr key={t.model + t.storage}><th scope="row">{t.model}, {t.storage}</th><Cell label={`${t.model}, ${t.storage}`} value={Number(t.value)} onSave={(v) => save({ type: 'trade_in_value', model: t.model, storage: t.storage, value: v })} /></tr>)}</tbody></table>}
      <AddLine fields={[['model', 'Model', 'iPhone 17'], ['storage', 'Storage', '256GB'], ['value', 'Value in $', '500', true]]} label="Add phone" onAdd={(v) => save({ type: 'trade_in_value', model: v.model, storage: v.storage, value: num(v.value) ?? 0 })} />
    </section>
);

export const Delivery = ({ data, save }: Part) => (
    <section>
      <h2>Delivery areas</h2><p>Customers choose their area when they order, and see what it costs and how long it takes.</p>
      {data.zones.length > 0 && <div class="dk-scroll"><table class="dk-zones"><thead><tr><th scope="col">Area</th><th scope="col">Fee in $</th><th scope="col">Time</th><th scope="col">Offered</th><th><span class="sr">Delete</span></th></tr></thead><tbody>{data.zones.map((z) => (
      <tr key={z.id}><th scope="row">{z.name_en}</th><Cell label={`Fee, ${z.name_en}`} value={Number(z.fee)} onSave={(v) => save({ type: 'zone', id: z.id, fee: v ?? 0 })} /><Box words label={`Time, ${z.name_en}`} now={z.eta_en ?? ''} onSave={(text) => save({ type: 'zone', id: z.id, eta_en: text })} />
        <td><label class="dk-check"><input type="checkbox" aria-label={`Offer ${z.name_en}`} checked={z.active} onChange={() => attempt(() => save({ type: 'zone', id: z.id, active: !z.active }), z.active ? `${z.name_en} is not offered any more` : `${z.name_en} is offered`)} /></label></td>
        <td><button class="link" type="button" aria-label={`Delete ${z.name_en}`} onClick={() => sure({ title: `Delete the area ${z.name_en}?`, text: 'To stop delivering there for a while, untick "Offered" instead.', yes: 'Delete it' }, () => save({ type: 'zone_delete', id: z.id }), `${z.name_en} is deleted`)}>Delete</button></td></tr>
      ))}</tbody></table></div>}
      <AddLine fields={[['name', 'Area', 'North'], ['fee', 'Fee in $', '4', true], ['eta', 'Time', '2 to 3 days']]} label="Add area" onAdd={(v) => save({ type: 'zone', id: null, name_en: v.name, fee: num(v.fee) ?? 0, eta_en: v.eta, active: true })} />
      <table class="dk-free"><tbody><tr><th scope="row">Free delivery for orders over, in $</th><Cell label="Free delivery for orders over, in $" value={data.settings.freeDeliveryOver || null} onSave={(v) => save({ type: 'free_delivery', over: v ?? 0 })} /></tr><tr><th scope="row">Call first when an order is from, in $</th><Cell label="Call first when an order is from, in $" value={data.settings.callOver || null} onSave={(v) => save({ type: 'settings', callOver: v ?? 0 })} /></tr></tbody></table>
      <p class="soft">Leave the first one empty and delivery always costs the fee of the area. The second one is for the desk only: a large order says that somebody should call before it leaves.</p>
    </section>
);

/** The sale on the home page: its name and last day. What is in it follows from the old prices of the products. */
export function SaleTime({ data, save }: Part) {
  const { busy, message, fields, form, run } = useSubmit();
  const { saleTitle, saleEnds } = data.settings;
  const n = data.products.filter((p) => p.active && !p.price_on_request && Number(p.compare_at_price) > Number(p.price)).length;
  const products = n === 1 ? '1 product is' : `${n} products are`;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await save({ type: 'sale', title: v.title, until: v.until }); say('The sale is saved'); });
  };
  return (
    <section>
      <h2>Sale</h2>
      <p>Every product with an old price is in the sale. {n ? `Now ${products} in it.` : 'Give a product an old price first, under Products.'} With a last day, the home page counts down to it. When that day is over, the old prices come back by themselves.</p>
      {saleEnds && <p class="notice good">{saleTitle || 'The sale'} runs until the end of {niceDate(saleEnds)}.</p>}
      <form method="post" class="dk-addline" ref={form} noValidate onSubmit={submit} key={saleTitle + saleEnds}>
        <Field label="Name of the sale" name="title" placeholder="End of year sale" maxLength={60} defaultValue={saleTitle} error={fields.title} />
        <Field label="Last day" name="until" type="date" min={shopDay()} defaultValue={saleEnds ? shopDay(new Date(saleEnds)) : ''} error={fields.until} />
        <button class="btn small" disabled={busy}>{saleEnds ? 'Save the sale' : 'Start the countdown'}</button>{message && !Object.keys(fields).length && <Note>{message}</Note>}
      </form>
      {(saleEnds || n > 0) && <p class="dk-links">
        {saleEnds && <button class="link" type="button" onClick={() => void run(() => save({ type: 'sale', title: '', until: null }))}>Remove the countdown, keep the prices</button>}
        {n > 0 && <button class="link" type="button" onClick={() => void ask({ title: 'End the sale now?', text: `The old price comes back on ${n === 1 ? '1 product' : `${n} products`}.`, yes: 'End the sale', no: 'Keep it running' }).then((yes) => { if (yes) void run(async () => { await save({ type: 'sale_end' }); say('The sale is over'); }); })}>End the sale now, put the old prices back</button>}
      </p>}
    </section>
  );
}

export function Promos({ data, save }: Part) {
  const { busy, message, fields, form, run } = useSubmit();
  const [kind, setKind] = useState<Promo['type']>('percent');
  const today = shopDay();
  const state = (p: Promo) => (!p.active ? 'Off' : p.expires_at && new Date(p.expires_at) < new Date() ? 'Over' : p.max_uses != null && p.used_count >= p.max_uses ? 'Used up' : 'On');
  const terms = (p: Promo) => [Number(p.min_subtotal) > 0 && `orders over ${money(Number(p.min_subtotal))}`, p.expires_at && `until ${niceDate(p.expires_at)}`, p.first_only && 'first order only'].filter(Boolean).join(', ') || 'Every order';
  const on = (p: Promo) => save({ type: 'promo', id: p.id, code: p.code, kind: p.type, value: Number(p.value), min_subtotal: Number(p.min_subtotal), max_uses: p.max_uses, until: p.expires_at && shopDay(new Date(p.expires_at)), active: !p.active, first_only: p.first_only });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await save({ type: 'promo', id: null, code: v.code, kind, value: Number(v.value), min_subtotal: num(v.min_subtotal) ?? 0, max_uses: num(v.max_uses), until: v.until || null, active: true, first_only: v.first_only === 'on' });
      say(`${v.code.trim().toUpperCase()} works now`);
      form.current?.reset();
    });
  };
  return (
    <section>
      <h2>Promo codes</h2>
      {data.promos.length > 0 && <div class="dk-scroll"><table class="dk-codes"><thead><tr><th scope="col">Code</th><th scope="col">Takes off</th><th scope="col">For</th><th scope="col">Used</th><th scope="col">Now</th><th><span class="sr">Delete</span></th></tr></thead><tbody>{data.promos.map((p) => (
        <tr key={p.id}><th scope="row">{p.code}{state(p) === 'On' && <button class="link dk-copy" type="button" aria-label={`Copy link with ${p.code}`} onClick={() => attempt(() => navigator.clipboard.writeText(`${location.origin}/?code=${encodeURIComponent(p.code)}`), 'The link is copied. Whoever opens it has the code in the bag')}>Copy link</button>}</th><td class="num">{p.type === 'percent' ? `${Number(p.value)}%` : money(Number(p.value))}</td><td>{terms(p)}</td><td class="num">{p.used_count}{p.max_uses != null && ` of ${p.max_uses}`}</td>
          <td><label class="dk-check"><input type="checkbox" checked={p.active} aria-label={`${p.code} works`} onChange={() => attempt(() => on(p), p.active ? `${p.code} is off` : `${p.code} works`)} />{state(p)}</label></td>
          <td><button class="link" type="button" aria-label={`Delete ${p.code}`} onClick={() => sure({ title: `Delete the code ${p.code}?`, text: 'To stop it for a while, untick it instead.', yes: 'Delete it' }, () => save({ type: 'promo_delete', id: p.id }), `${p.code} is deleted`)}>Delete</button></td></tr>
      ))}</tbody></table></div>}
      <form method="post" class="dk-addline" ref={form} noValidate onSubmit={submit}>
        <Field label="Code" name="code" placeholder="WELCOME10" error={fields.code} maxLength={30} />
        <label class="field"><span>Takes off</span><select value={kind} onChange={(e) => setKind((e.target as HTMLSelectElement).value as Promo['type'])}><option value="percent">A percentage</option><option value="fixed">An amount in $</option></select></label>
        <Field label={kind === 'percent' ? 'How many percent' : 'How many $'} name="value" type="number" min="0" step="any" inputMode="decimal" placeholder="10" error={fields.value} />
        <Field label="Only for orders over $" name="min_subtotal" type="number" min="0" step="any" inputMode="decimal" placeholder="Any order" error={fields.min_subtotal} />
        <Field label="Last day" name="until" type="date" min={today} error={fields.until} />
        <Field label="How many times" name="max_uses" type="number" min="1" inputMode="numeric" placeholder="No limit" error={fields.max_uses} />
        <label class="dk-check"><input type="checkbox" name="first_only" />Only for a first order</label>
        <button class="btn small" disabled={busy}>Add code</button>{message && !Object.keys(fields).length && <Note>{message}</Note>}
      </form>
    </section>
  );
}

/** What makes a box for an amount open the keyboard with numbers. */
const amounts = { type: 'number', min: '0', step: 'any', inputMode: 'decimal' } as const;

function AddLine({ fields, label, onAdd }: { fields: [name: string, label: string, example: string, number?: boolean][]; label: string; onAdd(v: Record<string, string>): Promise<void> }) {
  const { busy, message, form, run } = useSubmit();
  return (
    <form method="post" class="dk-addline" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); const v = values(form.current!); void run(async () => { if (Object.values(v).some((x) => !x.trim())) throw new SendError('Fill in every box.', 'form'); await onAdd(v); say(`${v.name ?? v.model} is added`); form.current?.reset(); }); }}>
      {fields.map(([name, text, hint, number]) => <label class="field" key={name}><span>{text}</span><input name={name} placeholder={hint} {...(number ? amounts : { type: 'text' as const })} /></label>)}
      <button class="btn small" disabled={busy}>{label}</button>{message && <Note>{message}</Note>}
    </form>
  );
}
