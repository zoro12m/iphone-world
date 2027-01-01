import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { lastVisitDay, orderSteps, repairName, repairSteps, tradeInSteps } from '~/config/services';
import { own } from '~/lib/bidi';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { noteParts } from '~/lib/spot';
import { ask, attempt, dayName, Empty, onDay, say, Status, sure, Tabs, when } from './desk-parts';
import { closed, followLink, fresh, linkTo, saidTo, statusName, waited, type Area, type Booking, type Customer, type Order, type Part, type Person, type Screen, type Trade } from './desk-types';
import { About, askNow, Facts, Holds, HowWas, isDue, lateMessage, offerEnds, remindLine, unhappy, useMinute, waits } from './DeskAbout';
import { ChangeOrder, TakeBack } from './DeskChange';
import { InLedger } from './DeskCheck';
import { KnownAs } from './DeskNotes';
import { aboutPhone } from './DeskLedger';
import { orderPaper, repairPaper, tradePaper, type Paper } from './DeskPaper';
import { GiftHere } from './DeskGifts';
import { Deliveries, Details, NewRepair, ParcelLabels, Watch, WhyNot } from './DeskDaily';
import NewOrder from './DeskOrder';
import { chat, Ico, niceDate, Note, useFollow, useSubmit } from './ui';

const pickupSteps = orderSteps.filter((s) => s !== 'out_for_delivery');
/** The button for the next step says what staff do. The status texts are written for the customer. */
const nextStep: Record<string, string> = {
  confirmed: 'Confirm the order', out_for_delivery: 'It is on its way', delivered: 'It is delivered',
  visit_confirmed: 'Confirm the visit', received: 'We have the phone', diagnosing: 'Start checking', waiting_approval: 'Wait for their approval', repairing: 'Start the repair', ready: 'Ready to collect', collected: 'They collected it',
  offered: 'We made an offer', accepted: 'They accepted', completed: 'Paid and done',
};
const noAmount = 'No amount is written down.';
const in_ = (...status: string[]) => (r: Person) => status.includes(r.status);
const isOpen = (r: Person) => !closed.has(r.status);

/** The note of a customer, and the place on the map when they added it for the driver. */
function Said({ note }: { note: string }) {
  const { text, map } = noteParts(note);
  return <>{text && <blockquote>{text}</blockquote>}{map && <p><a class="link" href={map} target="_blank" rel="noopener">Their place on the map</a></p>}</>;
}

export function Orders({ data, save, go, place }: Screen) {
  const owner = data.staff.role === 'owner';
  const [adding, setAdding] = useState(false);
  const [driving, setDriving] = useState(false);
  const [labels, setLabels] = useState<Order[] | null>(null);
  /** The order that is being changed, or of which something came back. */
  const [changing, setChanging] = useState<{ order: Order; what: 'change' | 'back' } | null>(null);
  const bring = data.orders.filter((o) => o.payment_method !== 'pickup' && ['confirmed', 'out_for_delivery'].includes(o.status));
  /** Where the money goes, for somebody who pays before it comes. */
  const sendIt = (o: Order) => (o.has_price_on_request ? '' : o.pay_how === 'whish' && data.settings.whishNumber ? ` Please send ${money(Number(o.total))} with Whish to ${data.settings.whishNumber}, and write ${o.number} with it.` : o.pay_how === 'omt' && data.settings.omtDetails ? ` Please send ${money(Number(o.total))} with OMT: ${data.settings.omtDetails.split('\n').join(', ')}. Write ${o.number} with it.` : '');
  /** Ready to send at each step, with what the customer has to know then. */
  const words = (o: Order) => {
    const what = o.order_items.map((i) => `${i.quantity > 1 ? `${i.quantity} x ` : ''}${i.name}`).join(', '), pays = o.has_price_on_request || o.paid_on ? '' : o.pay_how !== 'cash' ? sendIt(o) : ` ${o.payment_method === 'pickup' ? 'You pay' : 'Please have'} ${money(Number(o.total))} ${o.payment_method === 'pickup' ? 'at the shop.' : 'ready in cash.'}`, follow = ` You can follow it here: ${followLink(o)}`;
    if (o.status === 'pending') return `we have your order ${o.number}: ${what}.${o.has_price_on_request ? '' : ` The total is ${money(Number(o.total))}.`}${o.payment_method === 'pickup' ? ' When would you like to pick it up?' : ` We deliver it to ${[o.address, o.city].filter(Boolean).join(', ')}. Is that right?`}${o.paid_on ? '' : sendIt(o)}`;
    if (o.status === 'confirmed' && o.history.at(-1)?.status === 'not_home') return `we came with your order ${o.number}, and nobody was there. When can we come again? You can also choose a time here: ${followLink(o)}`;
    if (o.status === 'confirmed') return o.payment_method === 'pickup' ? `your order ${o.number} is ready for you.${pays}` : `your order ${o.number} is confirmed.${o.expected ? ` It comes ${o.expected}.` : ''}${follow}`;
    if (o.status === 'out_for_delivery') return `your order ${o.number} is on its way.${o.expected ? ` It comes ${o.expected}.` : ''}${pays}${o.courier_url ? ` See where it is: ${o.courier_url}` : ''}`;
    if (o.status === 'delivered') return `thank you for your order ${o.number}. Is everything right with it?`;
    return undefined;
  };
  useEffect(() => { if (place.pick === 'add') setAdding(true); }, [place.n]);
  // A fee has a line of its own above the total. This explains why there is none.
  const delivery = (o: Order) => (Number(o.delivery_fee) > 0 ? '' : o.zone_id !== null ? 'No delivery fee' : data.settings.freeDeliveryOver > 0 && Number(o.subtotal) - Number(o.discount) >= data.settings.freeDeliveryOver ? 'Free delivery' : 'The delivery price is not in the total. Agree it by phone.');
  const items = (o: Order) => o.order_items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${own(i.name)}` : own(i.name))).join(', ');
  const side = (o: Order) => (o.has_price_on_request ? 'Price to agree' : money(Number(o.total)));
  return (
    <>
      {driving && bring.length > 0 && <Deliveries rows={bring} save={save} onLabels={setLabels} onClose={() => setDriving(false)} />}
      {changing?.what === 'change' && <ChangeOrder order={changing.order} data={data} save={save} onClose={() => setChanging(null)} />}
      {changing?.what === 'back' && <TakeBack order={changing.order} data={data} save={save} go={go} onClose={() => setChanging(null)} />}
      {labels && <ParcelLabels rows={labels} onClose={() => setLabels(null)} />}
      {adding && <NewOrder data={data} save={save} go={go} onClose={() => { setAdding(false); if (place.pick === 'add') go('Orders', place.show); }} />}
      <Work<Order> area="Orders" kind="orders" data={data} rows={data.orders} go={go} place={place} more={[['ask', 'Ask how it is', (o) => askNow(o) || unhappy(o)]]} heads={['Order', 'Customer', 'Placed', 'Status', 'Total']}
        stages={[['new', 'New', in_('pending')], ['confirmed', 'Confirmed', in_('confirmed')], ['way', 'On its way', in_('out_for_delivery')]]}
        empty={<Empty title="No orders yet" action={<button class="btn lime" type="button" onClick={() => setAdding(true)}>New order</button>}>New orders from the site appear here by themselves. You can also write down what somebody orders by chat or by phone.</Empty>}
        action={<>{bring.length > 0 && <button class="btn quiet" type="button" onClick={() => setDriving(true)}>To deliver<span class="num">{bring.length}</span></button>}<button class="btn lime" type="button" onClick={() => setAdding(true)}>New order</button></>}
        end={owner && <p class="dk-links dk-tables"><span class="soft">As a table for Excel:</span>{([['This month', `?from=${shopDay().slice(0, 8)}01`], ['This year', `?from=${shopDay().slice(0, 4)}-01-01`], ['All orders', '']] as const).map(([name, query]) => <a key={name} class="btn small quiet" href={`/api/staff/orders-table${query}`} download>{name}</a>)}</p>}
        line={(o) => ({ what: items(o), where: o.payment_method === 'pickup' ? 'Picks up' : o.city, side: side(o) })}
        pane={(o, close) => (
          <Pane key={o.number} row={o} data={data} close={close} all="All orders" go={go} side={side(o)} steps={o.payment_method === 'pickup' ? pickupSteps : orderSteps} last={['cancelled']} paper={orderPaper(o, data.settings, data.products)}
            asks={o.has_price_on_request ? { delivered: 'One item has no price yet. Is the order really delivered?' } : undefined}
            words={words(o)} onSave={(status) => save({ type: 'order', number: o.number, status })}
            contact={<>
              <p>{o.payment_method === 'pickup' ? 'Picks up at the shop' : <>Deliver to {[own(o.address), own(o.city)].filter(Boolean).join(', ')}</>}{o.payment_method !== 'pickup' && delivery(o) && <small>{delivery(o)}</small>}</p>
              <Facts order={o} />
              {o.email && <p><a class="link" href={`mailto:${o.email}`}>{o.email}</a></p>}
              <Said note={o.notes ?? ''} />
              {!closed.has(o.status) && <Details key={o.updated_at} order={o} save={save} />}
            </>}
            extra={<><HowWas row={o} kind="order" data={data} save={save} thing={o.order_items[0]?.name ?? 'order'} />{o.status !== 'cancelled' && <About key={o.updated_at} row={o} kind="order" data={data} save={save} />}{o.status === 'cancelled' && <WhyNot order={o} save={save} />}{o.status !== 'cancelled' && <GiftHere data={data} save={save} phone={o.phone} />}<InLedger data={data} number={o.number} /><OrderNote order={o} save={save} /></>}
            foot={o.payment_method !== 'pickup' && ['confirmed', 'out_for_delivery'].includes(o.status) ? <><button class="btn small quiet" type="button" onClick={printPlain}><Ico name="print" size={18} />Print without prices</button><button class="btn small quiet" type="button" onClick={() => setLabels([o])}><Ico name="print" size={18} />Label for the parcel</button></> : owner && o.status === 'cancelled' && <button class="link dk-bad" type="button" onClick={() => sure({ title: `Delete ${o.number} for good?`, text: 'It disappears from the customer\'s list too. This cannot be undone.', yes: 'Delete it' }, () => { close(); return save({ type: 'order_delete', number: o.number }); }, `${o.number} is deleted`)}>Delete this order</button>}>
            <Watch order={o} orders={data.orders} /><Holds order={o} data={data} />
            <h3 class="dk-screen">What they ordered</h3>
            <ul class="dk-sum">
              {o.order_items.map((i) => <li key={i.id}><span>{i.quantity} × {own(i.name)}<small>{[i.storage, i.color].filter(Boolean).join(', ')}</small>{i.note && <small>Note: {own(i.note)}</small>}{i.warranty_until && <small>Warranty until {niceDate(i.warranty_until)}</small>}{i.returned > 0 && <small data-late>{i.returned === i.quantity ? 'Came back' : `${i.returned} came back`}{Number(i.refunded) > 0 && `, ${money(Number(i.refunded))} given back`}</small>}</span>{i.price_on_request && !closed.has(o.status) ? <Agree order={o.number} item={i} save={save} /> : <span class="num">{money(Number(i.unit_price) * i.quantity)}</span>}</li>)}
              {Number(o.discount) > 0 && <li data-money><span>Discount{o.promo_code && `, code ${o.promo_code}`}</span><span class="num">{money(-Number(o.discount))}</span></li>}
              {Number(o.delivery_fee) > 0 && <li data-money><span>Delivery</span><span class="num">{money(Number(o.delivery_fee))}</span></li>}
              <li class="dk-total" data-money><b>{o.has_price_on_request ? 'Total so far' : 'Total'}</b><b class="num">{money(Number(o.total))}</b></li>
            </ul>
            {o.source === 'staff' && <p class="soft">Written down by staff</p>}
            <p class="dk-links">{!closed.has(o.status) && <button class="btn small quiet" type="button" onClick={() => setChanging({ order: o, what: 'change' })}>Change what is in it</button>}
              {o.status === 'out_for_delivery' && o.payment_method !== 'pickup' && <button class="btn small quiet" type="button" onClick={() => attempt(() => save({ type: 'order_not_home', number: o.number }), 'It waits for another time')}>Nobody was there</button>}
              {o.status === 'delivered' && o.order_items.some((i) => i.quantity > i.returned) && <button class="btn small quiet" type="button" onClick={() => setChanging({ order: o, what: 'back' })}>Something came back</button>}</p>
            <HandOver data={data} order={o} />
          </Pane>
        )} />
    </>
  );
}

/** For a parcel that is a gift: the same paper, without what anything cost. */
function printPlain() {
  document.documentElement.setAttribute('data-plain', '');
  window.print();
  document.documentElement.removeAttribute('data-plain');
}

/** Which phone of the ledger the customer gets, when there is one. */
function HandOver({ data, order }: { data: Part['data']; order: Order }) {
  const mine = data.ledger?.phones.filter((f) => f.order?.number === order.number) ?? [];
  if (!mine.length || order.status === 'cancelled') return null;
  const done = order.status === 'delivered';
  return (
    <div class="dk-hand"><h3 class="dk-screen">{done ? 'They got' : 'Give them'} {mine.length === 1 ? 'this phone' : 'these phones'}</h3>
      <ul class="dk-sum">{mine.map((f) => <li key={f.id}><span>{data.products.find((p) => p.id === f.product_id)?.name_en ?? f.name}<small>{aboutPhone(f)}</small></span><span class="num">{f.imei ? `IMEI ${f.imei}` : 'No IMEI'}</span></li>)}</ul>
      {!done && mine.some((f) => f.no_customs) && <p class="notice">{mine.length === 1 ? 'This phone' : 'One of these phones'} is not mjamrak in your ledger. Tell the customer before they take it.</p>}
      {done && mine.some((f) => !f.gone_at && !data.ledger!.requests.some((r) => r.phone_id === f.id)) && <p class="notice">Your ledger does not know about this sale yet. <a class="link" href="#Ledger">See what to do</a></p>}
      {!done && mine.some((f) => f.gone_at) && <p class="notice">{mine.length === 1 ? 'This phone' : 'One of these phones'} has left your ledger. <a class="link" href="#Ledger">See what to do</a></p>}
    </div>
  );
}

/** The price of something the shop sells on request, once staff and customer agree on it. The total follows. */
function Agree({ order, item, save }: { order: string; item: Order['order_items'][number]; save: Part['save'] }) {
  const now = Number(item.unit_price) > 0 ? String(Number(item.unit_price)) : '';
  const [price, setPrice] = useState(now);
  const { busy, message, run } = useSubmit();
  return (
    <span class="dk-agree"><label><span class="sr">Price for {item.name}, in $</span><input type="number" min="0" step="any" inputMode="decimal" placeholder="Price" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>
      {price !== now && <button class="btn small" type="button" disabled={busy} onClick={() => void run(async () => { await save({ type: 'order_price', number: order, item: item.id, price: Number(price) }); say('The price is agreed'); })}>{busy ? 'Saving' : 'Agreed'}</button>}
      {message && <Note>{message}</Note>}</span>
  );
}

function OrderNote({ order, save }: { order: Order; save: Part['save'] }) {
  const [text, setText] = useFollow(order.admin_note ?? '');
  const { busy, message, run } = useSubmit();
  return (
    <section class="dk-note" data-dirty={text !== (order.admin_note ?? '') || undefined}>
      <label class="field"><span>Note for the team</span><textarea rows={2} maxLength={2000} placeholder="Only staff see this" value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
      {text !== (order.admin_note ?? '') && <button class="btn small" type="button" disabled={busy} onClick={() => void run(async () => { await save({ type: 'order_note', number: order.number, note: text }); say('The note is saved'); })}>{busy ? 'Saving' : 'Save note'}</button>}
      {message && <Note>{message}</Note>}
    </section>
  );
}

const visitOf = (r: Booking) => (r.preferred_date ? `${niceDate(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ''}` : '');

export function Repairs({ data, save, go, place }: Screen) {
  const [adding, setAdding] = useState(false);
  useEffect(() => { if (place.pick === 'add') setAdding(true); }, [place.n]);
  const add = <button class="btn lime" type="button" onClick={() => setAdding(true)}>New repair</button>;
  const others = (r: Booking) => (day: string) => data.repairs.filter((x) => x.number !== r.number && x.status === 'visit_confirmed' && x.preferred_date === day).map((x) => x.preferred_time?.toLowerCase() || 'no time');
  const words = (r: Booking) => (r.status === 'visit_confirmed' && r.preferred_date ? `your visit for the ${r.model} is confirmed: ${visitOf(r)}. Your reference is ${r.number}.`
    : r.status === 'waiting_approval' && r.quote != null ? `we checked your ${r.model} (${r.number}). The repair costs ${money(Number(r.quote))}. Shall we start? You can say yes or no here: ${followLink(r)}`
    : r.status === 'received' ? `we have your ${r.model} here. We check it and tell you the price before we start. You can follow it here: ${followLink(r)}`
    : r.status === 'ready' ? `your ${r.model} is fixed and ready to collect.${r.quote != null ? ` The repair costs ${money(Number(r.quote))}.` : ''} Your reference is ${r.number}.`
    : r.status === 'collected' ? `is everything good with your ${r.model} after the repair?` : undefined);
  const side = (r: Booking) => (r.quote != null ? money(Number(r.quote)) : r.estimate != null ? `About ${money(Number(r.estimate))}` : 'No price yet');
  return (<>
    {adding && <NewRepair data={data} save={save} go={go} onClose={() => { setAdding(false); if (place.pick === 'add') go('Repairs', place.show); }} />}
    <Work<Booking> area="Repairs" kind="repairs" data={data} rows={data.repairs} more={[['ask', 'Ask how it is', (r) => askNow(r) || unhappy(r)]]} go={go} place={place} heads={['Repair', 'Customer', 'Visit', 'Status', 'Price']}
      stages={[['new', 'To confirm', in_('booked')], ['visits', 'Visits', in_('visit_confirmed')], ['shop', 'In the shop', in_('received', 'diagnosing', 'waiting_approval', 'repairing')], ['ready', 'Ready', in_('ready')]]}
      empty={<Empty title="No repairs yet" action={add}>Write down a repair that came by WhatsApp, by phone or over the counter. It gets a reference, a paper and counts in your money.</Empty>} action={add}
      line={(r) => ({ what: `${r.model}: ${r.services.map(repairName).join(', ')}`, side: side(r), said: saidTo(r) === 'yes' ? 'They said yes' : saidTo(r) === 'no' ? 'They said no' : undefined, when: r.preferred_date ? <>{dayName(r.preferred_date)}<small>{r.preferred_time || 'No time yet'}</small></> : 'No day chosen' })}
      pane={(r, close) => (
        <Pane key={r.number} row={r} data={data} close={close} all="All repairs" go={go} side={side(r)} steps={repairSteps} last={['cancelled']} paper={repairPaper(r, data.settings)} extra={<><HowWas row={r} kind="repair" data={data} save={save} thing={r.model} />{r.status !== 'cancelled' && <About key={r.updated_at} row={r} kind="repair" data={data} save={save} />}<InLedger data={data} number={r.number} /></>} words={words(r)} amount={{ label: 'Price for the customer', value: r.quote, needed: { waiting_approval: 'Enter the price first.' }, without: { collected: 'No price is written down, so nothing counts as earned.' } }}
          visit={{ date: r.preferred_date, time: r.preferred_time, others: others(r) }} onSave={(status, amount, visit) => save({ type: 'repair', number: r.number, status, amount, date: visit?.date || null, time: visit?.time ?? '' })}>
          {saidTo(r) && <p class={`notice ${saidTo(r) === 'yes' ? 'good' : 'bad'}`}>{saidTo(r) === 'yes' ? `They said yes to ${money(Number(r.quote))} on the site. You can start.` : `They said no to ${money(Number(r.quote))} on the site. Call them about another price, or about giving the phone back.`}</p>}
          <h3>{r.model}</h3>
          <ul class="dk-sum">{r.services.map((s) => <li key={s}><span>{repairName(s)}</span></li>)}
            <li class="dk-total"><b>{r.quote != null ? 'Price' : <>Estimate<span class="dk-screen"> they saw</span></>}</b><b class="num">{r.quote != null ? money(Number(r.quote)) : r.estimate != null ? money(Number(r.estimate)) : 'After a check'}</b></li></ul>
          {r.warranty_until && <p>Warranty until {niceDate(r.warranty_until)}</p>}
          <p class="dk-screen">{visitOf(r) ? `${r.status === 'booked' ? 'They asked for' : 'Coming'} ${visitOf(r)}` : 'No day chosen'}</p>
          {r.details && <blockquote>{r.details}</blockquote>}
          {r.came_in && <p>When it came in: <b>{own(r.came_in)}</b></p>}
        </Pane>
      )} />
  </>);
}

export function TradeIns({ data, save, go, place }: Screen) {
  const side = (t: Trade) => (t.offer != null ? money(Number(t.offer)) : Number(t.estimate_high) > 0 ? `${money(Number(t.estimate_low))} to ${money(Number(t.estimate_high))}` : 'No price yet');
  return (
    <Work<Trade> area="Trade-ins" kind="tradeIns" data={data} rows={data.tradeIns} go={go} place={place} heads={['Phone', 'Customer', 'Asked', 'Status', 'Offer']}
      stages={[['new', 'To price', in_('requested')], ['offered', 'Offer sent', in_('offered')], ['accepted', 'Accepted', in_('accepted')]]} more={[['ends', 'Offer ends', (t) => offerEnds(t)]]}
      empty={<Empty title="No trade-in requests yet">When somebody wants to trade in their phone, you see here what they have and which phone they would like.</Empty>}
      line={(t) => ({ what: `${t.model}, ${t.storage}`, side: side(t), said: t.status === 'offered' && t.offer_until ? `${t.offer_until < shopDay() ? 'Ended' : 'Until'} ${onDay(t.offer_until)}` : undefined })}
      pane={(t, close) => (
        <Pane key={t.number} row={t} data={data} close={close} all="All trade-ins" go={go} side={side(t)} steps={tradeInSteps} last={['declined', 'cancelled']} paper={['accepted', 'completed'].includes(t.status) ? tradePaper(t, data.settings) : undefined}
          foot={['accepted', 'completed'].includes(t.status) && <a class="btn small quiet" href={linkTo('Products', '', `trade-${t.number}`)}><Ico name="plus" size={18} />Sell it in the shop</a>} extra={!closed.has(t.status) && <About key={t.updated_at} row={t} kind="trade_in" data={data} save={save} />} amount={{ label: 'Your offer', value: t.offer, needed: { offered: 'Enter your offer first.' }, without: { accepted: noAmount, completed: noAmount } }}
          words={t.status === 'offered' && t.offer != null ? `we can give you ${money(Number(t.offer))} for your ${t.model} (${t.number})${t.offer_until ? `. This offer stands until ${onDay(t.offer_until)}` : ''}. Is that good for you? You can say yes or no here: ${followLink(t)}` : t.status === 'accepted' ? `we agreed on your ${t.model}${t.offer != null ? ` for ${money(Number(t.offer))}` : ''}. Please back it up and turn off Find My before you bring it. Your reference is ${t.number}.` : undefined} onSave={(status, amount) => save({ type: 'trade_in', number: t.number, status, amount })}>
          <h3>{t.model}, {t.storage}</h3>
          <dl class="dk-facts">
            <div><dt>Condition</dt><dd>{t.condition[0].toUpperCase() + t.condition.slice(1).replace('_', ' ')}</dd></div>
            {t.battery && <div><dt>Battery</dt><dd>{t.battery}</dd></div>}
            {Number(t.estimate_high) > 0 && <div><dt>Estimate they saw</dt><dd class="num">{money(Number(t.estimate_low))} to {money(Number(t.estimate_high))}</dd></div>}
            {t.wanted && <div><dt>Would like</dt><dd>{t.wanted}</dd></div>}
          </dl>
        </Pane>
      )} />
  );
}

export function Messages({ data, save, place }: Screen) {
  useMinute();
  const answered = place.show === 'answered';
  const rows = data.messages.filter((m) => m.read === answered);
  if (!data.messages.length) return <Empty title="No messages yet">What people write on the contact page arrives here.</Empty>;
  return (
    <>
      <Tabs area="Messages" label="Messages" at={answered ? 'answered' : ''} items={[{ key: '', label: 'To answer', n: data.messages.filter((m) => !m.read).length }, { key: 'answered', label: 'Answered' }]} />
      {rows.length ? <ul class="dk-msgs">{rows.map((m) => (
        <li key={m.id} data-new={!m.read}><p><strong>{m.name}</strong><span class="soft">{when(m.created_at)}</span>{!m.read && lateMessage(m.created_at, data) && <span data-late="2">Waits for an answer</span>}{m.topic && <span class="soft">About {m.topic}</span>}{m.ref && <a class="link num" href={linkTo(m.ref.startsWith('RP') ? 'Repairs' : m.ref.startsWith('TI') ? 'Trade-ins' : 'Orders', '', m.ref)}>{m.ref}</a>}</p><p>{m.body}</p>
          <p class="dk-links"><a class="btn small" href={chat(m.phone, `Hello ${m.name}, `)} target="_blank" rel="noopener">Reply on WhatsApp</a><a class="btn small quiet" href={`tel:${m.phone}`}>Call {m.phone}</a>
            <button class="link" type="button" onClick={() => attempt(() => save({ type: 'message_read', id: m.id, read: !m.read }), m.read ? 'Back under To answer' : 'Marked as answered')}>{m.read ? 'Not answered yet' : 'Mark as answered'}</button>
            {m.read && <button class="link dk-bad" type="button" onClick={() => sure({ title: `Delete the message from ${m.name}?`, yes: 'Delete it' }, () => save({ type: 'message_delete', id: m.id }), 'The message is deleted')}>Delete</button>}</p></li>
      ))}</ul> : <p class="dk-none">{answered ? 'No answered messages.' : 'Every message is answered.'}</p>}
    </>
  );
}

interface Line { what: string; where?: string | null; side: string; /** What the customer answered, next to the status. */ said?: string; when?: ComponentChildren }
type Stage<T> = [key: string, label: string, test: (row: T) => boolean];
interface WorkProps<T extends Person> extends Pick<Screen, 'go' | 'place' | 'data'> {
  /** Tabs of this kind of work only. They are there as long as something is in them. */ more?: Stage<T>[];
  area: Area; kind: string; rows: T[]; heads: [string, string, string, string, string]; /** The stages, in the order work goes through them. */ stages: Stage<T>[];
  empty: ComponentChildren; action?: ComponentChildren; /** Under the list of what is finished. */ end?: ComponentChildren; line(row: T): Line; pane(row: T, close: () => void): ComponentChildren;
}

/**
 * One kind of work. What is open stands under the stage it is in, what waits for the shop first, so nobody has to look behind tabs for it. The one that is open
 * stands next to the list. On a phone it takes the screen.
 */
function Work<T extends Person>({ area, kind, data, rows, heads, stages, more = [], empty, action, end, line, pane, go, place }: WorkProps<T>) {
  useMinute();
  const me = data.people.length > 1 ? data.staff.name : '';
  const tabs: Stage<T>[] = [['', 'Open', isOpen], ...(me ? [['mine', 'Mine', (r) => isOpen(r) && r.responsible === me] as Stage<T>] : []), ['remind', 'Reminders', (r) => isOpen(r) && Boolean(r.remind_at)], ['late', 'No news', (r) => waited(r) > 0], ...more, ['done', 'Finished', (r) => !isOpen(r)]];
  /** Only there when there is something behind them. */
  const some = new Set(['mine', 'remind', 'late', ...more.map(([key]) => key)]);
  const known = [...tabs, ...stages].some(([key]) => key === place.show);
  const [text, setText] = useState(known ? '' : place.show);
  const [older, setOlder] = useState<T[]>([]);
  const tab = tabs.some(([key]) => key === place.show) ? place.show : '';
  const words = text.toLowerCase().trim();
  const digits = words.replace(/\D/g, '').replace(/^0+/, '');
  useEffect(() => { if (!known) setText(place.show); else if (place.show) setText(''); }, [place.n]);
  // An address can name a stage: "#Repairs/visits".
  useEffect(() => { if (stages.some(([key]) => key === place.show)) document.getElementById(`dk-stage-${place.show}`)?.scrollIntoView({ block: 'start' }); }, [place.n]);
  const picked = place.pick === 'add' ? '' : place.pick.toUpperCase();
  const asked = words.length > 2 ? words : picked && !rows.some((r) => r.number === picked) ? picked : '';
  // The desk only holds the latest finished work. Anything older is looked up while you type, or when a link leads to it.
  useEffect(() => {
    if (!asked) return setOlder([]);
    let current = true;
    const t = setTimeout(() => send<T[]>(`staff/find?${new URLSearchParams({ kind, q: asked })}`).then((r) => { if (current) setOlder(r); }, () => {}), 350);
    return () => { current = false; clearTimeout(t); };
  }, [asked, rows]);

  const test = tabs.find(([key]) => key === tab)![2];
  const here = rows.filter((r) => (words ? `${r.number} ${r.customer_name} ${r.phone}`.toLowerCase().includes(words) || (digits.length > 3 && r.phone.replace(/\D/g, '').includes(digits)) : test(r)));
  const found = [...here, ...(words ? older.filter((o) => !here.some((h) => h.number === o.number)) : [])];
  const open = picked ? [...rows, ...older].find((r) => r.number === picked) : undefined;
  const back = () => {
    const last = picked;
    go(area, words ? '' : tab);
    requestAnimationFrame(() => document.getElementById(`dk-${last}`)?.focus({ preventScroll: true }));
  };
  if (!rows.length && !picked && !words) return <>{empty}</>;
  const one = (r: T) => {
    const { what, where, side, said, when: at } = line(r), late = waited(r), slow = waits(r, data), ring = isOpen(r) && remindLine(r);
    return (
      <li key={r.number}><a id={`dk-${r.number}`} href={linkTo(area, words ? '' : tab, r.number)} aria-current={r.number === picked ? 'true' : undefined} data-new={fresh.has(r.status) || undefined}>
        <span class="dk-what"><b>{what}</b><small class="num">{r.number}</small></span>
        <span class="dk-who">{r.customer_name}<small><i>{r.phone}{where && ', '}</i>{where}</small></span>
        <span class="dk-when">{at ?? <>{dayName(r.created_at)}<small>{when(r.created_at).split(', ').at(-1)}</small></>}</span>
        <span class="dk-state"><Status status={r.status} />{said && <small data-said>{said}</small>}{slow ? <small data-late={slow.level}>{slow.text}</small> : late > 0 && <small data-late>No news for {late} days</small>}{ring && <small data-late={isDue(r) ? 2 : undefined}>{ring}</small>}{me && r.responsible && isOpen(r) && <small>{r.responsible}</small>}</span>
        <strong class="num">{side}</strong></a></li>
    );
  };
  // Whoever looks for somebody, or at what is finished, gets one list.
  const groups: [string, string, T[]][] = tab || words ? [['', '', found]] : [...stages.map(([key, label, of]): [string, string, T[]] => [key, label, found.filter(of)]), ['', 'Other', found.filter((r) => !stages.some(([, , of]) => of(r)))]];
  return (
    <div class="dk-split" data-open={open ? 'true' : undefined}>
      <div class="dk-left">
        <Tabs area={area} label="Show" at={words ? '-' : tab} onPick={() => setText('')} items={tabs.flatMap(([key, label, of]) => { const n = rows.filter(of).length; return some.has(key) && !n && tab !== key ? [] : [{ key, label, late: key === 'late' || (key === 'remind' && rows.some(isDue)), ...(key !== 'done' && { n }) }]; })} />
        <div class="dk-find"><label class="field"><span class="sr">Find by name, phone or reference</span><input type="search" placeholder="Name, phone or reference" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>{action}</div>
        {tab === 'late' && !words && <p class="soft">These have had no news for two days or more.</p>}
        {found.length ? <>
          <p class="dk-cols" aria-hidden="true">{heads.map((h) => <span key={h}>{h}</span>)}</p>
          {groups.map(([key, label, some]) => some.length > 0 && <section key={key} id={key && `dk-stage-${key}`}>{label && <h2 class="dk-stage">{label}<span class="num">{some.length}</span></h2>}<ul class="dk-list">{some.map(one)}</ul></section>)}
          {tab === 'done' && !words && found.length >= 40 && <p class="soft">The latest {found.length}. Search to find older ones.</p>}
          {tab === 'done' && !words && end}
        </> : <p class="dk-none">{words ? 'Nothing matches that.' : tab === 'late' ? 'Nothing waits that long any more.' : tab === '' ? 'Nothing is open. Everything here is finished.' : 'Nothing here right now.'}</p>}
      </div>
      {open && pane(open, back)}
    </div>
  );
}

interface Visit { date: string | null; time: string | null; others(day: string): string[] }
interface PaneProps {
  row: Person; data: Part['data']; close(): void; all: string; go: Screen['go']; side: string; steps: string[]; last: string[];
  /** `needed` says what to do before a status that makes no sense without an amount. `without` asks first. */
  amount?: { label: string; value: number | null; needed: Record<string, string>; without: Record<string, string> }; visit?: Visit; paper?: Paper;
  contact?: ComponentChildren; extra?: ComponentChildren; foot?: ComponentChildren;
  /** What the WhatsApp message says after the greeting, when there is something better than the status. */
  words?: string;
  /** Asked before the row goes to that status. */
  asks?: Record<string, string>;
  onSave(status: string, amount: number | null, visit?: { date: string; time: string }): Promise<void>; children: ComponentChildren;
}

/** One order, repair or trade-in: what to do next first, then who it is for, what it is and what happened. */
function Pane({ row, data, close, all, go, side, steps, last, amount, visit, paper, contact, extra, foot, words, asks, onSave, children }: PaneProps) {
  const at = steps.indexOf(row.status);
  const after = steps[at + 1];
  const [status, setStatus] = useState(row.status);
  // A colleague can change the price or the visit while this is open.
  const [price, setPrice] = useFollow(amount?.value != null ? String(amount.value) : '');
  const [date, setDate] = useFollow(visit?.date ?? ''), [time, setTime] = useFollow(visit?.time ?? '');
  const { busy, message, fields, form, run } = useSubmit();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: matchMedia('(min-width: 1181px)').matches }), []);
  useLayoutEffect(() => setStatus(row.status), [row.status]);
  const gone = row.status === 'cancelled';
  const value = price.trim() === '' ? null : Number(price);
  const planning = visit && ['booked', 'visit_confirmed'].includes(row.status);
  const others = planning && date ? visit.others(date) : [];
  const late = waited(row);
  const typed = (amount ? value !== (amount.value == null ? null : Number(amount.value)) : false) || (planning && (date !== (visit.date ?? '') || time !== (visit.time ?? '')));
  const move = async (to: string) => {
    if (to === 'cancelled' && to !== row.status && !(await ask({ title: `Cancel ${row.number} for ${own(row.customer_name)}?`, text: 'This cannot be undone.', yes: 'Cancel it', no: 'Go back' }))) return;
    const question = asks?.[to] ?? (value === null && to !== row.status ? amount?.without[to] : undefined);
    if (question && !(await ask({ title: 'Is that right?', text: question, yes: 'Yes, it is', no: 'Go back', bad: false }))) return;
    void run(async () => {
      if (to === 'visit_confirmed' && !date) throw new SendError('Choose the day of the visit first.', 'check_fields', { date: 'Choose the day of the visit first.' });
      if (value === null && amount?.needed[to]) throw new SendError(amount.needed[to], 'check_fields', { amount: amount.needed[to] });
      await onSave(to, value, visit && { date, time });
      say(to === row.status ? `${row.number} is saved` : `${row.number}: ${statusName(to)}`);
    });
  };
  const hello = `Hello ${row.customer_name}, this is iPhone World${words ? `: ${words}` : ` about ${row.number}: ${statusName(row.status).toLowerCase()}.`}`;
  return (
    <aside class="dk-pane" aria-labelledby="dk-pane-title">
      {paper?.head}
      <header>
        <button class="dk-back" type="button" onClick={close}><Ico name="left" />{all}</button>
        <h2 id="dk-pane-title" class="num" tabIndex={-1} ref={title}>{row.number}</h2><Status status={row.status} />
        <strong class="num">{side}</strong>
        <button class="dk-x" type="button" aria-label={`Close ${row.number}`} onClick={close}><Ico name="close" /></button>
      </header>
      {!gone && at >= 0 && <ol class="dk-steps" aria-label="Steps">{steps.map((s, i) => <li key={s} data-done={i <= at || undefined} aria-current={i === at ? 'step' : undefined}><span class="sr">{statusName(s)}</span></li>)}</ol>}
      {late > 0 && <p class="dk-late">No news for {late} days. Let {own(row.customer_name)} know how it is going.</p>}

      {!gone && (after || amount) && (
        <section class="dk-act" data-dirty={typed || undefined} ref={form as unknown as RefObject<HTMLElement>}>
          {planning && <div class="dk-half"><label class="field"><span>Day of the visit</span><input type="date" name="date" max={lastVisitDay()} value={date} aria-invalid={fields.date ? 'true' : undefined} onInput={(e) => setDate((e.target as HTMLInputElement).value)} /></label><label class="field"><span>Time</span><input maxLength={20} placeholder="10:30" value={time} onInput={(e) => setTime((e.target as HTMLInputElement).value)} /></label></div>}
          {planning && date && <p class="soft">{others.length ? `${others.length === 1 ? '1 other visit is' : `${others.length} other visits are`} confirmed that day: ${others.join(', ')}.` : 'No other visit is confirmed that day.'}</p>}
          {amount && <label class="field"><span>{amount.label}, in $</span><input name="amount" aria-invalid={fields.amount ? 'true' : undefined} inputMode="decimal" type="number" min="0" step="1" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>}
          {message && <Note>{message}</Note>}
          <p class="dk-links">
            {after && <button class="btn lime" type="button" disabled={busy} onClick={() => void move(after)}>{after === 'delivered' && steps === pickupSteps ? 'They picked it up' : nextStep[after]}</button>}
            {typed && <button class="btn quiet" type="button" disabled={busy} onClick={() => void move(row.status)}>Save only this</button>}
          </p>
        </section>
      )}

      <section class="dk-person">
        <h3>{row.customer_name}</h3><p class="dk-phone">{row.phone}{!paper && `, ${niceDate(row.created_at)}`}</p>
        <p class="dk-links"><a class="btn small" href={chat(row.phone, hello)} target="_blank" rel="noopener">WhatsApp</a><a class="btn small quiet" href={`tel:${row.phone}`}>Call {row.phone}</a></p>
        {contact}
        {row.phone && <KnownAs phone={row.phone} data={data} />}
        <Before phone={row.phone} go={go} />
      </section>
      <section>{children}</section>
      {extra}
      <History row={row} />
      <footer>
        {paper && <button class="btn small quiet" type="button" onClick={() => window.print()}><Ico name="print" size={18} />Print</button>}
        {!gone && <details class="dk-more"><summary>Change the status by hand</summary>
          <div><label class="field"><span>Status</span><select value={status} onChange={(e) => setStatus((e.target as HTMLSelectElement).value)}>{[...steps, ...last].map((s) => <option value={s} key={s}>{statusName(s)}</option>)}</select></label>
            <button class="btn small" type="button" disabled={busy || status === row.status} onClick={() => void move(status)}>{busy ? 'Saving' : 'Save changes'}</button></div></details>}
        {foot}
      </footer>
      {paper?.foot}
    </aside>
  );
}

/** What this customer did here before, by phone number. */
function Before({ phone, go }: { phone: string; go: Screen['go'] }) {
  const [c, setC] = useState<Customer | null>(null);
  useEffect(() => {
    let current = true;
    send<Customer[]>(`staff/customers?${new URLSearchParams({ q: phone })}`).then((r) => { if (current) setC(r[0] ?? null); }, () => {});
    return () => { current = false; };
  }, [phone]);
  if (!c) return null;
  const did = ([[c.orders, 'order', 'orders'], [c.repairs, 'repair', 'repairs'], [c.trades, 'trade-in', 'trade-ins']] as const).filter(([n]) => n).map(([n, one, more]) => `${n} ${n === 1 ? one : more}`);
  const lost = Number(c.lost) > 0 && <p class="soft">{c.lost === 1 ? '1 order was' : `${c.lost} orders were`} cancelled before</p>;
  if (c.orders + c.repairs + c.trades < 2) return <><p class="soft">Their first time here</p>{lost}</>;
  return <>{lost}<p class="soft">{did.join(', ')} so far{Number(c.spent) > 0 && `, ${money(Number(c.spent))} paid`}. <button class="link" type="button" onClick={() => go('Customers', phone)}>See this customer</button></p></>;
}

const History = ({ row }: { row: Person }) => (
  <section><h3>What happened</h3>
    <ol class="dk-history">{[...(row.history ?? [])].reverse().map((h, i) => <li key={i}><b>{statusName(h.status)}</b><small>{when(h.at)}{h.by && `, by ${h.by}`}</small></li>)}</ol>
  </section>
);
