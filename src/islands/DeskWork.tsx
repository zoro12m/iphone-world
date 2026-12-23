import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { orderSteps, repairName, repairSteps, statusText, tradeInSteps } from '~/config/services';
import { money } from '~/lib/money';
import { closed, fresh, type Booking, type Order, type Part, type Person, type Trade } from './desk-types';
import { chat, niceDate, niceTime, Note, useSubmit } from './ui';

const pickupSteps = orderSteps.filter((s) => s !== 'out_for_delivery');
/** The button for the next step says what staff do. The status texts are written for the customer. */
const nextStep: Record<string, string> = {
  confirmed: 'Confirm the order', out_for_delivery: 'It is on its way', delivered: 'It is delivered',
  received: 'We have the phone', diagnosing: 'Start checking', waiting_approval: 'Wait for their approval', repairing: 'Start the repair', ready: 'Ready to collect', collected: 'They collected it',
  offered: 'We made an offer', accepted: 'They accepted', completed: 'Paid and done',
};

export function Orders({ data, save, show }: Part & { show: string }) {
  const owner = data.staff.role === 'owner';
  const delivery = (o: Order) => (o.zone_id !== null || Number(o.delivery_fee) > 0 ? `${money(Number(o.delivery_fee))} delivery`
    : data.settings.freeDeliveryOver > 0 && Number(o.subtotal) - Number(o.discount) >= data.settings.freeDeliveryOver ? 'free delivery' : 'delivery price not in the total, agree it by phone');
  return (
    <List kind="orders" rows={data.orders} start={show} empty="No orders yet. New ones appear here by themselves." render={(o: Order) => (
      <Row key={o.number} row={o} title={o.order_items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.name}` : i.name)).join(', ')} side={money(Number(o.total))} steps={o.payment_method === 'pickup' ? pickupSteps : orderSteps} last={['cancelled']} print onSave={(status) => save({ type: 'order', number: o.number, status })}
        extra={<>
          <OrderNote order={o} save={save} />
          {owner && o.status === 'cancelled' && <button class="link dk-bad" type="button" onClick={() => confirm(`Delete ${o.number} for good? It disappears from the customer's list too.`) && void save({ type: 'order_delete', number: o.number })}>Delete this order</button>}
        </>}>
        <ul>
          {o.order_items.map((i, n) => <li key={n}><span>{i.quantity} × {i.name}<small>{[i.storage, i.color].filter(Boolean).join(', ')}</small></span><span class="num">{money(Number(i.unit_price) * i.quantity)}</span></li>)}
          {Number(o.discount) > 0 && <li><span>Discount{o.promo_code && `, code ${o.promo_code}`}</span><span class="num">{money(-Number(o.discount))}</span></li>}
          <li class="dk-total"><b>Total</b><b class="num">{money(Number(o.total))}</b></li>
        </ul>
        <p>{o.payment_method === 'pickup' ? 'Picks up at the shop' : <>Deliver to {[o.address, o.city].filter(Boolean).join(', ')} <span class="num">({delivery(o)})</span></>}</p>
        {o.notes && <p>From the customer: {o.notes}</p>}
        {o.email && <p>{o.email}</p>}
      </Row>
    )} />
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

export const Repairs = ({ data, save, show }: Part & { show: string }) => (
  <List kind="repairs" rows={data.repairs} start={show} empty="No repairs booked yet." render={(r: Booking) => (
    <Row key={r.number} row={r} title={`${r.model}: ${r.services.map(repairName).join(', ')}`} side={r.quote != null ? money(Number(r.quote)) : r.estimate != null ? `About ${money(Number(r.estimate))}` : ''} steps={repairSteps} last={['cancelled']} print amount={{ label: 'Price for the customer', value: r.quote }} onSave={(status, amount) => save({ type: 'repair', number: r.number, status, amount })}>
      <p>{r.preferred_date ? `Coming ${niceDate(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ''}` : 'No day chosen'}</p>
      {r.details && <p>{r.details}</p>}
    </Row>
  )} />
);

export const TradeIns = ({ data, save, show }: Part & { show: string }) => (
  <List kind="tradeIns" rows={data.tradeIns} start={show} empty="No trade-in requests yet." render={(t: Trade) => (
    <Row key={t.number} row={t} title={`${t.model}, ${t.storage}`} side={t.offer != null ? money(Number(t.offer)) : Number(t.estimate_high) > 0 ? `${money(Number(t.estimate_low))} to ${money(Number(t.estimate_high))}` : ''} steps={tradeInSteps} last={['declined', 'cancelled']} amount={{ label: 'Your offer', value: t.offer }} onSave={(status, amount) => save({ type: 'trade_in', number: t.number, status, amount })}>
      <p>Condition: {t.condition.replace('_', ' ')}{t.battery ? `. Battery: ${t.battery}` : ''}</p>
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

function List<T extends Person>({ kind, rows, start, empty, render }: { kind: string; rows: T[]; start: string; empty: string; render(row: T): ComponentChildren }) {
  const [text, setText] = useState(start);
  const [all, setAll] = useState(Boolean(start));
  const [older, setOlder] = useState<T[]>([]);
  const words = text.toLowerCase().trim();
  const digits = words.replace(/\D/g, '').replace(/^0+/, '');
  useEffect(() => setText(start), [start]);
  // The desk only holds the latest finished work. Anything older is looked up while you type.
  useEffect(() => {
    if (words.length < 3) return setOlder([]);
    let current = true;
    const t = setTimeout(() => send<T[]>(`staff/find?${new URLSearchParams({ kind, q: words })}`).then((r) => { if (current) setOlder(r); }, () => {}), 350);
    return () => { current = false; clearTimeout(t); };
  }, [words, rows]);
  const here = rows.filter((r) => (words ? `${r.number} ${r.customer_name} ${r.phone}`.toLowerCase().includes(words) || (digits.length > 3 && r.phone.replace(/\D/g, '').includes(digits)) : all || !closed.has(r.status)));
  const found = [...here, ...older.filter((o) => !here.some((h) => h.number === o.number))];
  if (!rows.length) return <p class="soft">{empty}</p>;
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Find by name, phone or reference</span><input type="search" placeholder="Name, phone or reference" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <label class="dk-check"><input type="checkbox" checked={all} onChange={() => setAll(!all)} />Show finished</label></div>
      {found.length ? <ul class="dk-list">{found.map(render)}</ul> : <p class="soft">{words ? 'Nothing matches that.' : 'Everything here is finished.'}</p>}
    </>
  );
}

function Row({ row, title, side, steps, last, amount, print, extra, onSave, children }: { row: Person; title: string; side: string; steps: string[]; last: string[]; amount?: { label: string; value: number | null }; print?: boolean; extra?: ComponentChildren; onSave(status: string, amount: number | null): Promise<void>; children: ComponentChildren }) {
  const after = steps[steps.indexOf(row.status) + 1];
  const [status, setStatus] = useState(row.status);
  const [price, setPrice] = useState(amount?.value != null ? String(amount.value) : '');
  const { busy, message, run } = useSubmit();
  useEffect(() => setStatus(row.status), [row.status]);
  const value = price.trim() === '' ? null : Number(price);
  const changed = status !== row.status || (amount ? value !== (amount.value == null ? null : Number(amount.value)) : false);
  const move = (to: string) => {
    if (to === 'cancelled' && !confirm(`Cancel ${row.number} for ${row.customer_name}? This cannot be undone.`)) return;
    void run(() => onSave(to, value));
  };
  const say = `Hello ${row.customer_name}, this is iPhone World about ${row.number}: ${(statusText[row.status] ?? row.status).toLowerCase()}.`;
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
          <span class="dk-status">{statusText[row.status] ?? row.status}</span><strong class="num">{side}</strong>
        </summary>
        <div class="dk-body">
          <div class="dk-info">{children}<p class="dk-phone">{row.phone}</p><p class="dk-links"><a class="btn small" href={chat(row.phone, say)} target="_blank" rel="noopener">WhatsApp</a><a class="btn small quiet" href={`tel:${row.phone}`}>Call {row.phone}</a>{print && <button class="btn small quiet" type="button" onClick={slip}>Print</button>}</p></div>
          <div class="dk-act">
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
