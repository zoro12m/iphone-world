import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { send, SendError } from '~/client/send';
import { orderSteps, repairName, repairSteps, statusText, tradeInSteps } from '~/config/services';
import { money } from '~/lib/money';
import type { RepairPrice, TradeInValue } from '~/lib/types';
import Prices, { type DeskZone } from './DeskPrices';
import Products, { type DeskProduct } from './DeskProducts';
import { Field, niceDate, Note, useSubmit, values } from './ui';
import './desk.css';

interface Person { number: string; customer_name: string; phone: string; status: string; created_at: string }
interface Order extends Person { email: string | null; city: string | null; address: string | null; notes: string | null; total: number; zone_id: number | null; delivery_fee: number; payment_method: string; order_items: { name: string; quantity: number; storage: string | null; color: string | null; unit_price: number }[] }
interface Booking extends Person { model: string; services: string[]; details: string | null; preferred_date: string | null; preferred_time: string | null; estimate: number | null; quote: number | null }
interface Trade extends Person { model: string; storage: string; condition: string; battery: string | null; estimate_low: number | null; estimate_high: number | null; offer: number | null }
interface Message { id: number; name: string; phone: string; body: string; read: boolean; created_at: string }
export interface DeskData {
  staff: { name: string; role: string };
  orders: Order[]; repairs: Booking[]; tradeIns: Trade[]; messages: Message[]; products: DeskProduct[];
  categories: { id: number; name_en: string }[]; alerts: { product_id: number; phone: string }[];
  repairPrices: RepairPrice[]; tradeInValues: TradeInValue[]; zones: DeskZone[];
}
export type Save = (change: Record<string, unknown>) => Promise<void>;

/** Lebanese numbers written locally get the country code WhatsApp needs. */
const whatsapp = (phone: string, text: string) => {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  const full = phone.trim().startsWith('+') || digits.startsWith('961') || digits.length > 8 ? digits : `961${digits.replace(/^0/, '')}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
};
const time = (iso: string) => `${niceDate(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
const closed = new Set(['delivered', 'collected', 'completed', 'cancelled', 'declined']);
const fresh = new Set(['pending', 'booked', 'requested']);

const tabs = ['Orders', 'Repairs', 'Trade-ins', 'Messages', 'Products', 'Prices'] as const;
type Tab = (typeof tabs)[number];

export default function Desk() {
  const [data, setData] = useState<DeskData | null>(null);
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading');
  const [problem, setProblem] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('Orders');

  const load = async () => {
    try {
      setData(await send<DeskData>('staff/desk'));
      setState('in');
      setProblem(null);
    } catch (e) {
      const err = e as SendError;
      if (err.code === 'sign_in') setState('out');
      else setProblem(err.message);
    }
  };
  useEffect(() => {
    void load();
    const wanted = decodeURIComponent(location.hash.slice(1)) as Tab;
    if (tabs.includes(wanted)) setTab(wanted);
    // Looks for new orders once a minute, only while someone is looking at the screen.
    const timer = setInterval(() => document.visibilityState === 'visible' && !document.querySelector('dialog[open]') && void load(), 60_000);
    return () => clearInterval(timer);
  }, []);

  const counts: Record<Tab, number> = {
    Orders: data?.orders.filter((o) => fresh.has(o.status)).length ?? 0,
    Repairs: data?.repairs.filter((o) => fresh.has(o.status)).length ?? 0,
    'Trade-ins': data?.tradeIns.filter((o) => fresh.has(o.status)).length ?? 0,
    Messages: data?.messages.filter((m) => !m.read).length ?? 0,
    Products: 0, Prices: 0,
  };
  const waiting = counts.Orders + counts.Repairs + counts['Trade-ins'] + counts.Messages;
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ''}Staff | iPhone World`; }, [waiting]);

  const save: Save = async (change) => {
    try {
      await send('staff/desk', change);
    } catch (e) {
      if ((e as SendError).code === 'sign_in') setState('out');
      throw e;
    }
    await load();
  };

  if (state === 'out') return <Login onIn={() => { setState('loading'); void load(); }} />;
  if (!data) return <div class="dk-wait">{problem ? <><Note>{problem}</Note><button class="btn" type="button" onClick={load}>Try again</button></> : <p role="status">Opening the desk</p>}</div>;

  return (
    <div class="dk">
      <nav class="dk-tabs" aria-label="Desk">
        {tabs.map((t) => <button key={t} type="button" aria-current={t === tab ? 'page' : undefined} onClick={() => { setTab(t); history.replaceState(null, '', `#${t}`); }}>{t}{counts[t] > 0 && <span class="num">{counts[t]}<span class="sr"> new</span></span>}</button>)}
        <span class="dk-who">{data.staff.name}</span>
        <button class="dk-out" type="button" onClick={async () => { await send('staff/logout', {}).catch(() => {}); setData(null); setState('out'); }}>Sign out</button>
      </nav>
      <div class="dk-main">
        <h1>{tab}</h1>
        {problem && <Note>{problem}</Note>}
        {tab === 'Orders' && (
          <List rows={data.orders} empty="No orders yet. New ones appear here by themselves." render={(o) => (
            <Row key={o.number} row={o} title={o.order_items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.name}` : i.name)).join(', ')} side={money(Number(o.total))} steps={o.payment_method === 'pickup' ? orderSteps.filter((s) => s !== 'out_for_delivery') : orderSteps} last={['cancelled']} onSave={(status) => save({ type: 'order', number: o.number, status })}>
              <ul>{o.order_items.map((i, n) => <li key={n}><span>{i.quantity} × {i.name}<small>{[i.storage, i.color].filter(Boolean).join(', ')}</small></span><span class="num">{money(Number(i.unit_price) * i.quantity)}</span></li>)}</ul>
              <p>{o.payment_method === 'pickup' ? 'Picks up at the shop' : <>Deliver to {[o.address, o.city].filter(Boolean).join(', ')} <span class="num">({o.zone_id === null ? 'delivery price not in the total, agree it by phone' : `${money(Number(o.delivery_fee))} delivery`})</span></>}</p>
              {o.notes && <p>Note: {o.notes}</p>}
              {o.email && <p>{o.email}</p>}
            </Row>
          )} />
        )}
        {tab === 'Repairs' && (
          <List rows={data.repairs} empty="No repairs booked yet." render={(r) => (
            <Row key={r.number} row={r} title={`${r.model}: ${r.services.map(repairName).join(', ')}`} side={r.quote != null ? money(Number(r.quote)) : r.estimate != null ? `About ${money(Number(r.estimate))}` : ''} steps={repairSteps} last={['cancelled']} amount={{ label: 'Price for the customer', value: r.quote }} onSave={(status, amount) => save({ type: 'repair', number: r.number, status, amount })}>
              <p>{r.preferred_date ? `Coming ${niceDate(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ''}` : 'No day chosen'}</p>
              {r.details && <p>{r.details}</p>}
            </Row>
          )} />
        )}
        {tab === 'Trade-ins' && (
          <List rows={data.tradeIns} empty="No trade-in requests yet." render={(t) => (
            <Row key={t.number} row={t} title={`${t.model}, ${t.storage}`} side={t.offer != null ? money(Number(t.offer)) : Number(t.estimate_high) > 0 ? `${money(Number(t.estimate_low))} to ${money(Number(t.estimate_high))}` : ''} steps={tradeInSteps} last={['declined', 'cancelled']} amount={{ label: 'Your offer', value: t.offer }} onSave={(status, amount) => save({ type: 'trade_in', number: t.number, status, amount })}>
              <p>Condition: {t.condition.replace('_', ' ')}{t.battery ? `. Battery: ${t.battery}` : ''}</p>
            </Row>
          )} />
        )}
        {tab === 'Messages' && (data.messages.length ? (
          <ul class="dk-msgs">{data.messages.map((m) => (
            <li key={m.id} data-new={!m.read}><p><strong>{m.name}</strong><span class="soft">{time(m.created_at)}</span></p><p>{m.body}</p>
              <p class="dk-links"><a class="btn small" href={whatsapp(m.phone, `Hello ${m.name}, `)} target="_blank" rel="noopener">Reply on WhatsApp</a><a class="btn small quiet" href={`tel:${m.phone}`}>Call {m.phone}</a>{!m.read && <button class="link" type="button" onClick={() => void save({ type: 'message_read', id: m.id })}>Mark as answered</button>}</p></li>
          ))}</ul>
        ) : <p class="soft">No messages yet.</p>)}
        {tab === 'Products' && <Products data={data} save={save} />}
        {tab === 'Prices' && <Prices data={data} save={save} />}
      </div>
    </div>
  );
}

function List<T extends Person>({ rows, empty, render }: { rows: T[]; empty: string; render(row: T): ComponentChildren }) {
  const [text, setText] = useState('');
  const [all, setAll] = useState(false);
  const words = text.toLowerCase().trim();
  const found = rows.filter((r) => (words ? `${r.number} ${r.customer_name} ${r.phone}`.toLowerCase().includes(words) : all || !closed.has(r.status)));
  if (!rows.length) return <p class="soft">{empty}</p>;
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Find by name, phone or reference</span><input type="search" placeholder="Name, phone or reference" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <label class="dk-check"><input type="checkbox" checked={all} onChange={() => setAll(!all)} />Show finished</label></div>
      {found.length ? <ul class="dk-list">{found.map(render)}</ul> : <p class="soft">{words ? 'Nothing matches that.' : 'Everything here is finished.'}</p>}
    </>
  );
}

function Row({ row, title, side, steps, last, amount, onSave, children }: { row: Person; title: string; side: string; steps: string[]; last: string[]; amount?: { label: string; value: number | null }; onSave(status: string, amount: number | null): Promise<void>; children: ComponentChildren }) {
  const after = steps[steps.indexOf(row.status) + 1];
  const [status, setStatus] = useState(row.status);
  const [price, setPrice] = useState(amount?.value != null ? String(amount.value) : '');
  const { busy, message, run } = useSubmit();
  useEffect(() => setStatus(row.status), [row.status]);
  const value = price.trim() === '' ? null : Number(price);
  const changed = status !== row.status || (amount ? value !== (amount.value == null ? null : Number(amount.value)) : false);
  const go = (to: string) => {
    if (to === 'cancelled' && !confirm(`Cancel ${row.number} for ${row.customer_name}? This cannot be undone.`)) return;
    void run(() => onSave(to, value));
  };
  const say = `Hello ${row.customer_name}, this is iPhone World about ${row.number}: ${(statusText[row.status] ?? row.status).toLowerCase()}.`;
  return (
    <li>
      <details>
        <summary>
          <span class="dk-dot" data-kind={fresh.has(row.status) ? 'new' : closed.has(row.status) ? 'done' : 'open'} />
          <span class="dk-title"><b>{title}</b><small>{row.customer_name}, <span class="num">{row.number}</span>, {time(row.created_at)}</small></span>
          <span class="dk-status">{statusText[row.status] ?? row.status}</span><strong class="num">{side}</strong>
        </summary>
        <div class="dk-body">
          <div class="dk-info">{children}<p class="dk-links"><a class="btn small" href={whatsapp(row.phone, say)} target="_blank" rel="noopener">WhatsApp</a><a class="btn small quiet" href={`tel:${row.phone}`}>Call {row.phone}</a></p></div>
          <div class="dk-act">
            {after && row.status !== 'cancelled' && <button class="btn lime" type="button" disabled={busy} onClick={() => go(after)}>{statusText[after]}</button>}
            <label class="field"><span>Status</span><select value={status} disabled={row.status === 'cancelled'} onChange={(e) => setStatus((e.target as HTMLSelectElement).value)}>{[...steps, ...last].map((s) => <option value={s} key={s}>{statusText[s]}</option>)}</select></label>
            {amount && <label class="field"><span>{amount.label}</span><input inputMode="decimal" type="number" min="0" step="1" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>}
            {changed && <button class="btn" type="button" disabled={busy} onClick={() => go(status)}>{busy ? 'Saving' : 'Save changes'}</button>}
            {message && <Note>{message}</Note>}
          </div>
        </div>
      </details>
    </li>
  );
}

function Login({ onIn }: { onIn(): void }) {
  const { busy, message, fields, form, run } = useSubmit();
  const first = useRef(true);
  useEffect(() => { if (first.current) form.current?.querySelector('input')?.focus(); first.current = false; }, []);
  return (
    <form method="post" class="dk-login" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); const v = values(form.current!); void run(async () => { await send('staff/login', { email: v.email, password: v.password }); onIn(); }); }}>
      <h1>Staff sign in</h1>
      <Field label="Email" name="email" type="email" autocomplete="username" error={fields.email} required />
      <Field label="Password" name="password" type="password" autocomplete="current-password" error={fields.password} required />
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <button class="btn lime wide" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
    </form>
  );
}
