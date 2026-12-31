import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { lastVisitDay, repairModels, repairs } from '~/config/services';
import { own } from '~/lib/bidi';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { phoneProblem } from '~/lib/phone';
import { ask, say, unsaved } from './desk-parts';
import type { Go, Order, Part } from './desk-types';
import { Field, Ico, Note, useSubmit, values } from './ui';

/** A repair that came by WhatsApp, by phone or over the counter, written down by staff: from then on it has a reference, a paper and a place in the money. */
export function NewRepair({ data, save, go, onClose }: Part & { go: Go; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), key = useMemo(() => crypto.randomUUID(), []);
  const [picked, setPicked] = useState<string[]>([]);
  const [here, setHere] = useState(true);
  const [model, setModel] = useState('');
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  // What the price list says for these, when it knows every one of them.
  const known = picked.map((s) => data.repairPrices.find((p) => p.model.toLowerCase() === model.trim().toLowerCase() && p.service === s)?.price);
  const sum = picked.length && known.every((p) => p != null) ? known.reduce<number>((n, p) => n + Number(p), 0) : null;
  const filled = () => { const v = values(form.current!); return picked.length > 0 || [v.model, v.name, v.phone, v.details, v.quote].some(Boolean); };
  const leave = async () => { if (!filled() || await ask(unsaved)) box.current?.close(); };
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const wrong = Object.fromEntries(Object.entries({ model: v.model.trim().length < 2 && 'Enter which phone it is.', services: !picked.length && 'Choose what needs fixing.', name: v.name.trim().length < 2 && 'Enter their name.', phone: phoneProblem(v.phone) }).filter(([, t]) => t)) as Record<string, string>;
      if (Object.keys(wrong).length) throw new SendError(Object.values(wrong)[0], 'check_fields', wrong);
      const { number } = await save<{ number: string }>({ path: 'repairs', key, model: v.model, services: picked, name: v.name, phone: v.phone, details: v.details, here, quote: v.quote ? Number(v.quote) : null, date: here ? '' : v.date ?? '', time: here ? '' : v.time ?? '' });
      say(`${number} is written down`);
      box.current?.close();
      go('Repairs', '', number);
    });
  };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} onCancel={(e) => { if (e.target === box.current && filled()) { e.preventDefault(); void leave(); } }} aria-labelledby="dk-repair-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-repair-title">New repair</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <p class="soft">For somebody who wrote on WhatsApp, called or came in. They get a reference to follow it with, and you can print a paper.</p>
        <Field label="Which phone?" name="model" list="dk-models" autocomplete="off" maxLength={60} placeholder="iPhone 13" value={model} onInput={(e) => setModel((e.target as HTMLInputElement).value)} error={fields.model} />
        <datalist id="dk-models">{repairModels.map((m) => <option key={m} value={m} />)}</datalist>
        <fieldset><legend class="label">What is wrong?</legend><div class="choices">{repairs.map((r) => <label class="choice" key={r.slug}><input type="checkbox" name="services" checked={picked.includes(r.slug)} aria-invalid={fields.services ? 'true' : undefined} onChange={(e) => setPicked((e.target as HTMLInputElement).checked ? [...picked, r.slug] : picked.filter((s) => s !== r.slug))} /><span>{r.name}</span></label>)}</div>
          {fields.services && <p class="error">{fields.services}</p>}</fieldset>
        <div class="dk-half">
          <Field label="Their name" name="name" autocomplete="off" maxLength={80} error={fields.name} />
          <Field label="Their phone number" name="phone" type="tel" inputMode="tel" autocomplete="off" data-number error={fields.phone} />
        </div>
        <fieldset><legend class="label">Where is the phone?</legend><div class="choices">{([[true, 'We have it here'], [false, 'They will bring it']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="here" checked={here === v} onChange={() => setHere(v)} /><span>{label}</span></label>)}</div></fieldset>
        <div class="dk-half">
          {!here && <Field label="Day of the visit (optional)" name="date" type="date" min={shopDay()} max={lastVisitDay()} error={fields.date} />}
          {!here && <Field label="Time (optional)" name="time" maxLength={20} placeholder="10:30" />}
          <Field label="Price in $ (optional)" name="quote" type="number" min="0" step="any" inputMode="decimal" placeholder={sum !== null ? String(sum) : 'You can add it later'} hint={sum !== null ? `Your price list says ${money(sum)}.` : undefined} error={fields.quote} />
        </div>
        <Field area label="Anything to remember (optional)" name="details" maxLength={800} placeholder="Passcode is with them, small crack on the back already" error={fields.details} />
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <footer><span /><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the repair'}</button></footer>
      </form>
    </dialog>
  );
}

const place = (o: Order) => [o.address, o.city].filter(Boolean).join(', ');
const goods = (o: Order) => o.order_items.map((i) => `${i.quantity} x ${[i.name, i.storage, i.color].filter(Boolean).join(', ')}`).join('; ');

/** Everything that has to be brought to somebody, with what each one pays: to print, or to send to whoever drives. */
export function Deliveries({ rows, onClose }: { rows: Order[]; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => box.current?.showModal(), []);
  const cash = rows.reduce((n, o) => n + Number(o.total), 0);
  const text = ['Deliveries', ...rows.map((o, i) => `${i + 1}. ${o.customer_name}, ${o.phone}\n${place(o)}${o.notes ? `\nNote: ${o.notes}` : ''}\n${goods(o)}\nTo collect: ${o.has_price_on_request ? 'ask the shop' : money(Number(o.total))} (${o.number})`), `All together: ${money(cash)}`].join('\n\n');
  return (
    <dialog class="dk-move dk-deliver" ref={box} onClose={onClose} aria-labelledby="dk-deliver-title">
      <div>
        <header><h2 id="dk-deliver-title">To deliver</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">Every order that is confirmed or on its way. Only the driver should get this list: it has names, numbers and addresses.</p>
        <ol>{rows.map((o) => (
          <li key={o.number}><p><b>{own(o.customer_name)}</b><span class="num">{o.has_price_on_request ? 'Price to agree' : money(Number(o.total))}</span></p>
            <p>{own(place(o))}{o.notes && <small>{o.notes}</small>}<small>{goods(o)}</small></p>
            <p class="dk-links dk-screen"><a class="btn small quiet" href={`tel:${o.phone}`}>Call {o.phone}</a><a class="btn small quiet" href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${place(o)}, Lebanon` })}`} target="_blank" rel="noopener">Map</a></p>
            <p class="dk-print">{o.phone}, {o.number}</p></li>
        ))}</ol>
        <p class="dk-all"><b>Cash to collect</b><b class="num">{money(cash)}</b></p>
        <footer class="dk-links"><a class="btn lime" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener"><Ico name="whatsapp" size={20} />Send to the driver</a><button class="btn quiet" type="button" onClick={() => window.print()}><Ico name="print" size={18} />Print</button></footer>
      </div>
    </dialog>
  );
}

/** Where it goes and whom to call, put right as long as it is not there yet. The total stays: another delivery area is a price, and that is agreed by phone. */
export function Details({ order: o, save }: { order: Order; save: Part['save'] }) {
  const [open, setOpen] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  if (!open) return <button class="link" type="button" onClick={() => setOpen(true)}>Correct the name, number or address</button>;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await save({ type: 'order_details', number: o.number, name: v.name, phone: v.phone, city: v.city ?? '', address: v.address ?? '' }); say(`${o.number} is corrected`); setOpen(false); });
  };
  return (
    <form method="post" class="dk-fix" ref={form} noValidate onSubmit={submit}>
      <Field label="Name" name="name" defaultValue={o.customer_name} maxLength={80} error={fields.name} />
      <Field label="Phone number" name="phone" type="tel" inputMode="tel" defaultValue={o.phone} error={fields.phone} hint="They follow the order with this number." />
      {o.payment_method !== 'pickup' && <Field label="Town or city" name="city" defaultValue={o.city ?? ''} maxLength={80} error={fields.city} />}
      {o.payment_method !== 'pickup' && <Field label="Street, building and floor" name="address" defaultValue={o.address ?? ''} maxLength={300} error={fields.address} />}
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links"><button class="btn small" disabled={busy}>{busy ? 'Saving' : 'Save'}</button><button class="btn small quiet" type="button" onClick={() => setOpen(false)}>Cancel</button></p>
    </form>
  );
}

const reasons = ['They changed their mind', 'No answer', 'We do not have it', 'Ordered twice', 'Only a test'];
/** Why an order did not happen. It goes into the note of the team, so a month later somebody can see what goes wrong most. */
export function WhyNot({ order: o, save }: { order: Order; save: Part['save'] }) {
  const { busy, message, run } = useSubmit();
  if (/^Cancelled: /m.test(o.admin_note ?? '')) return null;
  return (
    <section><h3>Why was it cancelled?</h3>
      <div class="dk-links">{reasons.map((r) => <button class="btn small quiet" type="button" key={r} disabled={busy} onClick={() => void run(async () => { await save({ type: 'order_note', number: o.number, note: [o.admin_note, `Cancelled: ${r.toLowerCase()}`].filter(Boolean).join('\n') }); say('Written down'); })}>{r}</button>)}</div>
      {message && <Note>{message}</Note>}</section>
  );
}
