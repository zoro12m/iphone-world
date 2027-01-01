import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { send, type SendError } from '~/client/send';
import { repairName } from '~/config/services';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { say, touched } from './desk-parts';
import { linkTo, type Part } from './desk-types';
import { Field, Ico, niceDate, Note, useSubmit, values } from './ui';

interface Count { label: string; times: number }
type Marks = Partial<Record<'good' | 'ok' | 'slow', number>>;
/** Costs, and who sold how much, are only there for an owner. */
interface All {
  hours: { day: number; hour: number; n: number }[]; from: Count[]; path: Record<'visits' | 'looks' | 'puts' | 'starts' | 'orders', number>; chats: Count[]; speed: Partial<Record<'show' | 'jump' | 'tap', Marks>>;
  unsold: { id: number; name: string; stock: number; looks: number; puts: number }[]; towns: { name: string; orders: number; sales: number }[];
  orders: { n: number; average: number; pieces: number; several: number }; buyers: { n: number; again: number }; codes: { code: string; orders: number; sales: number; cost: number }[];
  repairs: { service: string; n: number; sales: number; days: number | null }[]; people?: { name: string; counter: number; orders: number; repairs: number; n: number }[];
  stock: { pieces: number; price: number; cost?: number; uncosted?: number }; stock_days: { day: string; price: number; cost?: number }[];
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const sources: Record<string, string> = { google: 'Google', search: 'Another search', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', whatsapp: 'WhatsApp', maps: 'Google Maps', other: 'Another website', direct: 'Typed the address or a saved link' };
const pages: Record<string, string> = { home: 'Home page', shop: 'The shop', product: 'The page of a product', repair: 'Repairs', 'trade-in': 'Trade-in', bag: 'The bag', help: 'Help and guides', contact: 'Contact', other: 'Another page', '': 'Not known' };
const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const share = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : '');
/** "8 (33%)", and only the 0 when there is nothing. */
const part = (n: number, of: number) => (n && of > 0 ? `${n} (${share(n, of)})` : String(n));
const sum = (list: { n: number }[]) => list.reduce((all, x) => all + x.n, 0);

/** One part of the numbers, closed until somebody wants it. What matters most in it stands on the line itself. */
const Fold = ({ name, says, children }: { name: string; says: string; children: ComponentChildren }) => (
  <details class="dk-topic"><summary><h2>{name}</h2><span>{says}</span></summary><div class="dk-pair">{children}</div></details>
);
/** A list with a bar behind each number, so the largest is seen before it is read. */
const Bars = ({ title, rows, none }: { title: string; rows: { name: string; n: number; says?: string }[]; none: string }) => {
  const most = Math.max(1, ...rows.map((r) => r.n));
  return <section><h3>{title}</h3>{rows.length ? <ul class="dk-rank dk-long">{rows.map((r) => <li key={r.name}><span>{r.name}</span><i aria-hidden="true">{r.n > 0 && <b style={`inline-size:${(r.n / most) * 100}%`} />}</i><b class="num">{r.says ?? r.n}</b></li>)}</ul> : <p class="soft">{none}</p>}</section>;
};

/** Everything that is not about the money of these days. `query` is the span somebody chose above. */
export default function MoreNumbers({ query, data, save }: Part & { query: string }) {
  const owner = data.staff.role === 'owner';
  const [all, setAll] = useState<All | null>(null), [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    let current = true;
    send<All>(`staff/numbers?${query}`).then((a) => { if (current) { setAll(a); setProblem(null); } }, (e: SendError) => current && setProblem(e.message));
    return () => { current = false; };
  }, [query, data]);
  if (problem) return <Note>{problem}</Note>;
  if (!all) return <p role="status" class="soft">Counting the rest</p>;
  const byDay = days.map((name, i) => ({ name, n: sum(all.hours.filter((h) => h.day === i + 1)) }));
  // Two hours together: single ones jump too much in a small shop.
  const byHour = Array.from({ length: 12 }, (_, i) => ({ name: `${String(i * 2).padStart(2, '0')}:00 to ${String(i * 2 + 2).padStart(2, '0')}:00`, n: sum(all.hours.filter((h) => Math.floor(h.hour / 2) === i)) })).filter((h) => h.n);
  const best = byDay.reduce((a, b) => (b.n > a.n ? b : a)), { path, stock } = all, cost = Number(stock.cost ?? 0), before = all.stock_days[0];
  const steps = [['Came to the site', path.visits], ['Opened a product', path.looks], ['Put something in the bag', path.puts], ['Began to order', path.starts], ['Ordered', path.orders]] as const;
  const repairs = all.repairs.reduce((n, r) => n + r.n, 0), names = { show: 'The page is there', jump: 'Nothing jumps', tap: 'A tap answers' } as const;
  return (
    <div class="dk-folds">
      <Fold name="From a visit to an order" says={path.visits ? `${some(path.visits, 'visit')}, ${some(path.orders, 'order')}` : 'Nobody was counted yet'}>
        <Bars title="Where they stop" none="Nobody was counted in these days." rows={path.visits ? steps.map(([name, n]) => ({ name, n, says: name === 'Came to the site' ? String(n) : part(n, path.visits) })) : []} />
        <Bars title="Where they came from" none="Not counted in these days yet." rows={all.from.map((f) => ({ name: sources[f.label] ?? f.label, n: f.times }))} />
        <section><h3>Opened often, and nobody took one</h3>{all.unsold.length ? <ul class="dk-rank">{all.unsold.map((u) => <li key={u.id}><span><a class="link" href={linkTo('Products', '', String(u.id))}>{u.name}</a></span><small class="num">{u.puts ? `${u.puts} in a bag` : 'never in a bag'}</small><b class="num">{u.looks}</b></li>)}</ul> : <p class="soft">None. What is opened often is also bought.</p>}
          {all.unsold.length > 0 && <p class="dk-foot">Most of the time it is the price or the photo.</p>}</section>
        <Bars title="WhatsApp, and from which page" none="Nobody opened it in these days." rows={all.chats.map((c) => ({ name: pages[c.label] ?? 'Another page', n: c.times }))} />
        <section><h3>How quick the site was for them</h3>{Object.keys(all.speed).length ? <ul class="dk-rank">{(['show', 'jump', 'tap'] as const).map((k) => { const m = all.speed[k] ?? {}, n = (m.good ?? 0) + (m.ok ?? 0) + (m.slow ?? 0); return <li key={k}><span>{names[k]}</span><small>{m.slow ? `slow for ${share(m.slow, n)}` : 'slow for nobody'}</small><b class="num">{n ? `${share(m.good ?? 0, n)} good` : 'Not yet'}</b></li>; })}</ul> : <p class="soft">Not measured in these days yet.</p>}
          <p class="dk-foot">Measured on their own phones, by the limits Google uses.</p></section>
      </Fold>
      <Fold name="When, and from where" says={best.n ? `Most on ${best.name}` : 'Nothing in these days'}>
        <Bars title="Day of the week" none="Nothing in these days." rows={best.n ? byDay : []} />
        <Bars title="Time of the day" none="Nothing in these days." rows={byHour} />
        <Bars title="Towns we deliver to" none="No deliveries in these days." rows={all.towns.map((t) => ({ name: own(t.name), n: t.orders, says: `${t.orders}, ${money(Number(t.sales))}` }))} />
      </Fold>
      <Fold name="Orders and customers" says={all.orders.n ? `${money(Number(all.orders.average))} for each order` : 'No orders in these days'}>
        <section><h3>An order</h3><ul class="dk-rank"><li><span>Costs on average</span><b class="num">{money(Number(all.orders.average))}</b></li><li><span>Pieces in it</span><b class="num">{Number(all.orders.pieces)}</b></li><li><span>With more than one thing</span><b class="num">{part(all.orders.several, all.orders.n)}</b></li></ul></section>
        <section><h3>Customers</h3><ul class="dk-rank"><li><span>Ordered in these days</span><b class="num">{all.buyers.n}</b></li><li><span>Not for the first time</span><b class="num">{part(all.buyers.again, all.buyers.n)}</b></li></ul></section>
        <section><h3>Codes</h3>{all.codes.length ? <ul class="dk-rank">{all.codes.map((c) => <li key={c.code}><span>{c.code}</span><small class="num">{some(c.orders, 'order')} for {money(Number(c.sales))}</small><b class="num">{money(Number(c.cost))} off</b></li>)}</ul> : <p class="soft">Nobody used a code in these days.</p>}</section>
      </Fold>
      <Fold name="Repairs" says={repairs ? `${some(repairs, 'repair')} collected` : 'None collected in these days'}>
        <section><h3>By kind</h3>{repairs ? <ul class="dk-rank">{all.repairs.map((r) => <li key={r.service}><span>{repairName(r.service)}</span><small class="num">{r.n}{r.days !== null && `, ${Number(r.days) < 1 ? 'the same day' : `${some(Number(r.days), 'day')} on average`}`}</small><b class="num">{money(Number(r.sales))}</b></li>)}</ul> : <p class="soft">A repair counts on the day it is collected.</p>}</section>
      </Fold>
      {all.people && <Fold name="Who sold what" says={all.people.length ? `${all.people[0].name} the most` : 'Nobody in these days'}>
        <section>{all.people.length ? <ul class="dk-rank">{all.people.map((p) => <li key={p.name}><span>{p.name}</span><small class="num">{[Number(p.counter) && `counter ${money(Number(p.counter))}`, Number(p.orders) && `orders ${money(Number(p.orders))}`, Number(p.repairs) && `repairs ${money(Number(p.repairs))}`].filter(Boolean).join(', ')}</small><b class="num">{money(Number(p.counter) + Number(p.orders) + Number(p.repairs))}</b></li>)}</ul> : <p class="soft">Sales at the counter count for whoever wrote them down.</p>}
          <p class="dk-foot">An order or a repair counts for whoever looks after it, once it is paid. Without a name on it, it counts for nobody.</p></section>
      </Fold>}
      <Fold name="What lies in the shop" says={`${some(stock.pieces, 'piece')}, sold for ${money(Number(stock.price))}`}>
        <section><h3>Right now</h3><ul class="dk-rank"><li><span>Pieces</span><b class="num">{stock.pieces}</b></li><li><span>When all of it is sold</span><b class="num">{money(Number(stock.price))}</b></li>{stock.cost !== undefined && <li><span>What it cost{Boolean(stock.uncosted && cost) && <small>Without {some(stock.uncosted!, 'piece')} that {stock.uncosted === 1 ? 'has' : 'have'} no cost</small>}</span><b class="num">{stock.uncosted && !cost ? 'Not known' : money(cost)}</b></li>}</ul></section>
        {all.stock_days.length > 1 && <section><h3>Since {niceDate(before.day)}</h3><ul class="dk-rank"><li><span>For sale</span><b class="num">{change(Number(stock.price) - Number(before.price))}</b></li>{stock.cost !== undefined && <li><span>At cost</span><b class="num">{change(cost - Number(before.cost ?? 0))}</b></li>}</ul></section>}
        {owner && <section><p class="soft">What stands still and for how long is under <a class="link" href={linkTo('Buying', 'still')}>Buying, Standing still</a>.</p></section>}
      </Fold>
      {owner && <Target goal={data.house.goal ?? 0} save={save} />}
      <p class="dk-links dk-screen"><button class="btn quiet" type="button" onClick={printAll}><Ico name="print" size={18} />Print or save as PDF</button></p>
    </div>
  );
}
const change = (n: number) => (Math.round(n) === 0 ? 'The same' : `${money(Math.abs(n))} ${n > 0 ? 'more' : 'less'}`);

/** On paper everything is open, whatever is open on the screen. */
function printAll() {
  const shut = [...document.querySelectorAll<HTMLDetailsElement>('.dk-topic:not([open])')];
  shut.forEach((d) => { d.open = true; });
  window.print();
  shut.forEach((d) => { d.open = false; });
}

function Target({ goal, save }: { goal: number; save: Part['save'] }) {
  const { busy, message, fields, form, run } = useSubmit();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const amount = Number(values(form.current!).amount) || 0;
    void run(async () => { await save({ type: 'month_goal', amount }); form.current?.removeAttribute('data-dirty'); say(amount ? 'The dashboard shows how far you are' : 'No goal any more'); });
  };
  return (
    <Fold name="A goal for the month" says={goal ? money(goal) : 'None yet'}>
      <section><p class="soft">How much you want to collect in a month. Only you see it, under “Collected” on the dashboard. Empty: no goal.</p>
        <form method="post" class="dk-form" ref={form} noValidate onSubmit={submit} onInput={touched}>
          <Field label="Goal in dollars" name="amount" type="number" min="0" step="1" inputMode="numeric" defaultValue={goal || ''} error={fields.amount} />
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <p class="dk-links"><button class="btn" disabled={busy}>{busy ? 'Saving' : 'Save the goal'}</button></p>
        </form></section>
    </Fold>
  );
}
