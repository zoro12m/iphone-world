import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { orderSteps, repairName, repairSteps, statusText, tradeInSteps } from '~/config/services';
import { money } from '~/lib/money';
import NewOrder from './DeskOrder';
import { closed, fresh, waited, type Booking, type Go, type Order, type Part, type Person, type Trade } from './desk-types';
import { chat, niceDate, niceTime, Note, useSubmit } from './ui';

const pickupSteps = orderSteps.filter((s) => s !== 'out_for_delivery');
/** The button for the next step says what staff do. The status texts are written for the customer. */
const nextStep: Record<string, string> = {
  confirmed: 'Confirm the order', out_for_delivery: 'It is on its way', delivered: 'It is delivered',
  visit_confirmed: 'Confirm the visit', received: 'We have the phone', diagnosing: 'Start checking', waiting_approval: 'Wait for their approval', repairing: 'Start the repair', ready: 'Ready to collect', collected: 'They collected it',
  offered: 'We made an offer', accepted: 'They accepted', completed: 'Paid and done',
};

export function Orders({ data, save, show, go }: Part & { show: string; go: Go }) {
  const owner = data.staff.role === 'owner';
  const [adding, setAdding] = useState(false);
  // A fee has a line of its own above the total. This explains why there is none.
  const delivery = (o: Order) => (Number(o.delivery_fee) > 0 ? '' : o.zone_id !== null ? 'no delivery fee' : data.settings.freeDeliveryOver > 0 && Number(o.subtotal) - Number(o.discount) >= data.settings.freeDeliveryOver ? 'free delivery' : 'delivery price not in the total, agree it by phone');
  return (
    <>
    {adding && <NewOrder data={data} save={save} go={go} onClose={() => setAdding(false)} />}
    <List kind="orders" rows={data.orders} start={show} empty="No orders yet. New ones appear here by themselves." action={<button class="btn lime" type="button" onClick={() => setAdding(true)}>New order</button>} render={(o: Order) => (
      <Row key={o.number} row={o} title={o.order_items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.name}` : i.name)).join(', ')} side={o.has_price_on_request ? 'Price to agree' : money(Number(o.total))} ask={o.has_price_on_request ? { delivered: 'One item has no price yet. Is the order really delivered?' } : undefined} steps={o.payment_method === 'pickup' ? pickupSteps : orderSteps} last={['cancelled']} print onSave={(status) => save({ type: 'order', number: o.number, status })}
        extra={<>
          <OrderNote order={o} save={save} />
          {owner && o.status === 'cancelled' && <button class="link dk-bad" type="button" onClick={() => confirm(`Delete ${o.number} for good? It disappears from the customer's list too.`) && void save({ type: 'order_delete', number: o.number })}>Delete this order</button>}
        </>}>
        <ul>
          {o.order_items.map((i, n) => <li key={n}><span>{i.quantity} × {i.name}<small>{[i.storage, i.color].filter(Boolean).join(', ')}</small></span>{i.price_on_request && !closed.has(o.status) ? <Agree order={o.number} item={i} save={save} /> : <span class="num">{money(Number(i.unit_price) * i.quantity)}</span>}</li>)}
          {Number(o.discount) > 0 && <li><span>Discount{o.promo_code && `, code ${o.promo_code}`}</span><span class="num">{money(-Number(o.discount))}</span></li>}
          {Number(o.delivery_fee) > 0 && <li><span>Delivery</span><span class="num">{money(Number(o.delivery_fee))}</span></li>}
          <li class="dk-total"><b>{o.has_price_on_request ? 'Total so far' : 'Total'}</b><b class="num">{money(Number(o.total))}</b></li>
        </ul>
        {o.source === 'staff' && <p>Written down by staff</p>}
        <p>{o.payment_method === 'pickup' ? 'Picks up at the shop' : <>Deliver to {[o.address, o.city].filter(Boolean).join(', ')}{delivery(o) && ` (${delivery(o)})`}</>}</p>
        {o.notes && <p>From the customer: {o.notes}</p>}
        {o.email && <p>{o.email}</p>}
      </Row>
    )} />
    </>
  );
}

/** The price of something the shop sells on request, once staff and customer agree on it. The total follows. */
function Agree({ order, item, save }: { order: string; item: Order['order_items'][number]; save: Part['save'] }) {
  const now = Number(item.unit_price) > 0 ? String(Number(item.unit_price)) : '';
  const [price, setPrice] = useState(now);
  const { busy, message, run } = useSubmit();
  return (
    <span class="dk-agree"><label><span class="sr">Price for {item.name}, in $</span><input type="number" min="0" step="any" inputMode="decimal" placeholder="Price" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>
      {price !== now && <button class="btn small" type="button" disabled={busy} onClick={() => void run(() => save({ type: 'order_price', number: order, item: item.id, price: Number(price) }))}>{busy ? 'Saving' : 'Agreed'}</button>}
      {message && <Note>{message}</Note>}</span>
  );
}

function OrderNote({ order, save }: { order: Order; save: Part['save'] }) {
  const [text, setText] = useState(order.admin_note ?? '');
  const { busy, message, run } = useSubmit();
  useEffect(() => setText(order.admin_note ?? ''), [order.admin_note]);
  return (
    <div class="dk-note">
      <label class="field"><span>Note for the team</span><textarea rows={2} maxLength={2000} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
      {text !== (order.admin_note ?? '') && <button class="btn small" type="button" disabled={busy} onClick={() => void run(() => save({ type: 'order_note', number: order.number, note: text }))}>{busy ? 'Saving' : 'Save note'}</button>}
      {message && <Note>{message}</Note>}
    </div>
  );
}

export const Repairs = ({ data, save, show }: Part & { show: string }) => {
  const others = (r: Booking) => (day: string) => data.repairs.filter((x) => x.number !== r.number && x.status === 'visit_confirmed' && x.preferred_date === day).map((x) => x.preferred_time?.toLowerCase() || 'no time');
  const when = (r: Booking) => (r.preferred_date ? `${niceDate(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ''}` : '');
  const say = (r: Booking) => (r.status === 'visit_confirmed' && r.preferred_date ? `your visit for the ${r.model} is confirmed: ${when(r)}. Your reference is ${r.number}.`
    : r.status === 'waiting_approval' && r.quote != null ? `we checked your ${r.model} (${r.number}). The repair costs ${money(Number(r.quote))}. Shall we start?` : undefined);
  return (
    <List kind="repairs" rows={data.repairs} start={show} empty="No repairs booked yet." render={(r: Booking) => (
      <Row key={r.number} row={r} title={`${r.model}: ${r.services.map(repairName).join(', ')}`} side={r.quote != null ? money(Number(r.quote)) : r.estimate != null ? `About ${money(Number(r.estimate))}` : ''} steps={repairSteps} last={['cancelled']} print say={say(r)} amount={{ label: 'Price for the customer', value: r.quote }}
        visit={{ date: r.preferred_date, time: r.preferred_time, others: others(r) }} onSave={(status, amount, visit) => save({ type: 'repair', number: r.number, status, amount, date: visit?.date || null, time: visit?.time ?? '' })}>
        <p>{when(r) ? `${r.status === 'booked' ? 'They asked for' : 'Coming'} ${when(r)}` : 'No day chosen'}</p>
        {r.details && <p>{r.details}</p>}
      </Row>
    )} />
  );
};

export const TradeIns = ({ data, save, show }: Part & { show: string }) => (
  <List kind="tradeIns" rows={data.tradeIns} start={show} empty="No trade-in requests yet." render={(t: Trade) => (
    <Row key={t.number} row={t} title={`${t.model}, ${t.storage}`} side={t.offer != null ? money(Number(t.offer)) : Number(t.estimate_high) > 0 ? `${money(Number(t.estimate_low))} to ${money(Number(t.estimate_high))}` : ''} steps={tradeInSteps} last={['declined', 'cancelled']} amount={{ label: 'Your offer', value: t.offer }}
      say={t.status === 'offered' && t.offer != null ? `we can give you ${money(Number(t.offer))} for your ${t.model} (${t.number}). Is that good for you?` : undefined} onSave={(status, amount) => save({ type: 'trade_in', number: t.number, status, amount })}>
      <p>Condition: {t.condition.replace('_', ' ')}{t.battery ? `. Battery: ${t.battery}` : ''}</p>
      {t.wanted && <p>Would like: {t.wanted}</p>}
    </Row>
  )} />
);

export function Messages({ data, save }: Part) {
  if (!data.messages.length) return <p class="soft">No messages yet.</p>;
  return (
    <ul class="dk-msgs">{data.messages.map((m) => (
      <li key={m.id} data-new={!m.read}><p><strong>{m.name}</strong><span class="soft">{niceTime(m.created_at)}</span></p><p>{m.body}</p>
        <p class="dk-links"><a class="btn small" href={chat(m.phone, `Hello ${m.name}, `)} target="_blank" rel="noopener">Reply on WhatsApp</a><a class="btn small quiet" href={`tel:${m.phone}`}>Call {m.phone}</a>
          <button class="link" type="button" onClick={() => void save({ type: 'message_read', id: m.id, read: !m.read })}>{m.read ? 'Not answered yet' : 'Mark as answered'}</button>
          {m.read && <button class="link dk-bad" type="button" onClick={() => confirm(`Delete the message from ${m.name}?`) && void save({ type: 'message_delete', id: m.id })}>Delete</button>}</p></li>
    ))}</ul>
  );
}

function List<T extends Person>({ kind, rows, start, empty, action, render }: { kind: string; rows: T[]; start: string; empty: string; action?: ComponentChildren; render(row: T): ComponentChildren }) {
  // "late" is no name to look for: it shows what nobody touched for two days.
  const first = start === 'late' ? '' : start;
  const [text, setText] = useState(first);
  const [all, setAll] = useState(Boolean(first));
  const [older, setOlder] = useState<T[]>([]);
  const words = text.toLowerCase().trim();
  const digits = words.replace(/\D/g, '').replace(/^0+/, '');
  useEffect(() => { setText(first); setAll(Boolean(first)); }, [start]);
  // The desk only holds the latest finished work. Anything older is looked up while you type.
  useEffect(() => {
    if (words.length < 3) return setOlder([]);
    let current = true;
    const t = setTimeout(() => send<T[]>(`staff/find?${new URLSearchParams({ kind, q: words })}`).then((r) => { if (current) setOlder(r); }, () => {}), 350);
    return () => { current = false; clearTimeout(t); };
  }, [words, rows]);
  const here = rows.filter((r) => (words ? `${r.number} ${r.customer_name} ${r.phone}`.toLowerCase().includes(words) || (digits.length > 3 && r.phone.replace(/\D/g, '').includes(digits)) : all || !closed.has(r.status)));
  const late = start === 'late' && !words && !all;
  const found = [...(late ? here.filter((r) => waited(r)) : here), ...older.filter((o) => !here.some((h) => h.number === o.number))];
  if (!rows.length) return <><p class="soft">{empty}</p>{action && <p>{action}</p>}</>;
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Find by name, phone or reference</span><input type="search" placeholder="Name, phone or reference" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <label class="dk-check"><input type="checkbox" checked={all} onChange={() => setAll(!all)} />Show finished</label>{action}</div>
      {late && <p class="soft">These have had no news for two days or more. <a href={`#${encodeURIComponent({ orders: 'Orders', repairs: 'Repairs', tradeIns: 'Trade-ins' }[kind]!)}`}>Show everything open</a></p>}
      {found.length ? <ul class="dk-list">{found.map(render)}</ul> : <p class="soft">{words ? 'Nothing matches that.' : late ? 'Nothing waits that long any more.' : 'Everything here is finished.'}</p>}
    </>
  );
}

interface Visit { date: string | null; time: string | null; others(day: string): string[] }
interface RowProps {
  row: Person; title: string; side: string; steps: string[]; last: string[]; amount?: { label: string; value: number | null }; visit?: Visit; print?: boolean; extra?: ComponentChildren;
  /** What the WhatsApp message says after the greeting, when there is something better than the status. */
  say?: string;
  /** Asked before the row goes to that status. */
  ask?: Record<string, string>;
  onSave(status: string, amount: number | null, visit?: { date: string; time: string }): Promise<void>; children: ComponentChildren;
}

function Row({ row, title, side, steps, last, amount, visit, print, extra, say: words, ask, onSave, children }: RowProps) {
  const after = steps[steps.indexOf(row.status) + 1];
  const [status, setStatus] = useState(row.status);
  const [price, setPrice] = useState(amount?.value != null ? String(amount.value) : '');
  const [date, setDate] = useState(visit?.date ?? '');
  const [time, setTime] = useState(visit?.time ?? '');
  const { busy, message, fields, run } = useSubmit();
  useEffect(() => setStatus(row.status), [row.status]);
  useEffect(() => { setDate(visit?.date ?? ''); setTime(visit?.time ?? ''); }, [visit?.date, visit?.time]);
  const value = price.trim() === '' ? null : Number(price);
  const planning = visit && ['booked', 'visit_confirmed'].includes(row.status);
  const others = planning && date ? visit.others(date) : [];
  const late = waited(row);
  const changed = status !== row.status || (amount ? value !== (amount.value == null ? null : Number(amount.value)) : false) || (planning && (date !== (visit.date ?? '') || time !== (visit.time ?? '')));
  const move = (to: string) => {
    if (to === 'cancelled' && !confirm(`Cancel ${row.number} for ${row.customer_name}? This cannot be undone.`)) return;
    if (ask?.[to] && !confirm(ask[to])) return;
    void run(async () => {
      if (to === 'visit_confirmed' && !date) throw new SendError('Choose the day of the visit first.', 'check_fields', { date: 'Choose the day of the visit first.' });
      await onSave(to, value, visit && { date, time });
    });
  };
  const say = `Hello ${row.customer_name}, this is iPhone World${words ? `: ${words}` : ` about ${row.number}: ${(statusText[row.status] ?? row.status).toLowerCase()}.`}`;
  // Only the opened slip goes on paper.
  const slip = (e: MouseEvent) => {
    const li = (e.currentTarget as HTMLElement).closest('li.dk-row')!;
    li.setAttribute('data-print', '');
    addEventListener('afterprint', () => li.removeAttribute('data-print'), { once: true });
    window.print();
  };
  return (
    <li class="dk-row">
      <details>
        <summary>
          <span class="dk-dot" data-kind={fresh.has(row.status) ? 'new' : closed.has(row.status) ? 'done' : 'open'} />
          <span class="dk-title"><b>{title}</b><small>{row.customer_name}, <span class="num">{row.number}</span>, {niceTime(row.created_at)}</small></span>
          <span class="dk-status">{statusText[row.status] ?? row.status}{late > 0 && <small data-late>No news for {late} days</small>}</span><strong class="num">{side}</strong>
        </summary>
        <div class="dk-body">
          <div class="dk-info">{children}<p class="dk-phone">{row.phone}</p><p class="dk-links"><a class="btn small" href={chat(row.phone, say)} target="_blank" rel="noopener">WhatsApp</a><a class="btn small quiet" href={`tel:${row.phone}`}>Call {row.phone}</a>{print && <button class="btn small quiet" type="button" onClick={slip}>Print</button>}</p></div>
          <div class="dk-act">
            {planning && <div class="dk-half"><label class="field"><span>Day of the visit</span><input type="date" name="date" value={date} aria-invalid={fields.date ? 'true' : undefined} onInput={(e) => setDate((e.target as HTMLInputElement).value)} /></label><label class="field"><span>Time</span><input maxLength={20} placeholder="10:30" value={time} onInput={(e) => setTime((e.target as HTMLInputElement).value)} /></label></div>}
            {planning && date && <p class="soft">{others.length ? `${others.length === 1 ? '1 other visit is' : `${others.length} other visits are`} confirmed that day: ${others.join(', ')}.` : 'No other visit is confirmed that day.'}</p>}
            {after && row.status !== 'cancelled' && <button class="btn lime" type="button" disabled={busy} onClick={() => move(after)}>{after === 'delivered' && steps === pickupSteps ? 'They picked it up' : nextStep[after]}</button>}
            <label class="field"><span>Status</span><select value={status} disabled={row.status === 'cancelled'} onChange={(e) => setStatus((e.target as HTMLSelectElement).value)}>{[...steps, ...last].map((s) => <option value={s} key={s}>{statusText[s]}</option>)}</select></label>
            {amount && <label class="field"><span>{amount.label}</span><input inputMode="decimal" type="number" min="0" step="1" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>}
            {changed && <button class="btn" type="button" disabled={busy} onClick={() => move(status)}>{busy ? 'Saving' : 'Save changes'}</button>}
            {message && <Note>{message}</Note>}
            {extra}
          </div>
        </div>
      </details>
    </li>
  );
}
