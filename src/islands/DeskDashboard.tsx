import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { IconName } from '~/config/icons';
import { money } from '~/lib/money';
import { unlisted } from '~/lib/pieces';
import { fresh, isBack, nameOf, runsLow, type Area, type Go, type Part, type Sales } from './desk-types';
import { Ico, niceDate, Note } from './ui';

const spans = [[1, 'Today', 'yesterday'], [7, '7 days', 'the 7 days before'], [30, '30 days', 'the 30 days before']] as const;
const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export default function Dashboard({ data, go }: Part & { go: Go }) {
  const [days, setDays] = useState<1 | 7 | 30>(7);
  const [sales, setSales] = useState<Sales | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Counted again whenever the desk loads new orders.
  useEffect(() => {
    let current = true;
    send<Sales>(`staff/sales?days=${days}`).then((s) => { if (current) { setSales(s); setProblem(null); } }, (e: SendError) => current && setProblem(e.message));
    return () => { current = false; };
  }, [days, data]);

  const low = data.products.filter(runsLow).sort((a, b) => a.stock - b.stock);
  const back = data.alerts.filter((a) => isBack(data.products, a));
  const isNew = (rows: { status: string }[]) => rows.filter((r) => fresh.has(r.status)).length;
  const todo = ([
    ['bag', isNew(data.orders), 'new order to confirm', 'new orders to confirm', 'Orders'],
    ['repair', isNew(data.repairs), 'repair booked', 'repairs booked', 'Repairs'],
    ['trade', isNew(data.tradeIns), 'trade-in to price', 'trade-ins to price', 'Trade-ins'],
    ['chat', data.messages.filter((m) => !m.read).length, 'message to answer', 'messages to answer', 'Messages'],
    ['box', low.length, 'product running low', 'products running low', 'Stock', 'low'],
    ['call', back.length, 'person to tell it is back', 'people to tell it is back', 'Stock', 'waiting'],
  ] as [IconName, number, string, string, Area, string?][]).filter(([, n]) => n > 0);

  const s = data.settings;
  const shown = data.products.filter((p) => p.active);
  const missing = ([
    [!s.whatsapp || !s.phoneDisplay, 'Your phone and WhatsApp number', 'Settings'],
    [!s.addressEn || !s.hoursEn, 'Your address and opening hours', 'Settings'],
    [!data.zones.some((z) => z.active), 'Delivery areas and their prices', 'Prices'],
    [!data.repairPrices.length, 'Repair prices, so customers see an estimate', 'Prices'],
    [!data.tradeInValues.length, 'Trade-in values, so customers see an estimate', 'Prices'],
    [!shown.length, 'Your first product', 'Products'],
    [shown.some((p) => !p.images.length), `Your own photos for ${count(shown.filter((p) => !p.images.length).length, 'product', 'products')}`, 'Products'],
    [shown.some((p) => p.storage_options.some((o) => p.storage_prices[o] == null)), 'A price for every storage size', 'Products'],
    [data.products.some((p) => p.active && unlisted(p).length), 'Pieces the shop cannot sell, because their colour or size is not on the list', 'Stock', 'loose'],
    [data.products.some((p) => p.cost_price == null), `What ${count(data.products.filter((p) => p.cost_price == null).length, 'product', 'products')} cost you, to know your profit`, 'Products'],
  ] as [boolean, string, Area, string?][]).filter(([yes]) => yes);

  const now = sales?.totals.now;
  const span = spans.find(([d]) => d === days)!;
  return (
    <>
      {todo.length ? (
        <ul class="dk-todo" aria-label="Waiting for you">{todo.map(([icon, n, one, more, area, show]) => <li key={more}><button type="button" onClick={() => go(area, show)}><Ico name={icon} size={26} /><span><b class="num">{n}</b> {n === 1 ? one : more}</span></button></li>)}</ul>
      ) : <p class="notice good">Nothing is waiting for you. New orders, repairs and messages show up here by themselves.</p>}

      <section class="dk-sales">
        <header><h2>Sales</h2>
          <div class="dk-seg" role="group" aria-label="Period">{spans.map(([d, label]) => <button key={d} type="button" aria-pressed={d === days ? 'true' : 'false'} onClick={() => setDays(d)}>{label}</button>)}</div>
        </header>
        {problem && <Note>{problem}</Note>}
        {now && sales && (
          <>
            <dl class="dk-figures">
              <div><dt>Sold</dt><dd class="num">{money(now.sales)}<Change now={now.sales} before={sales.totals.before.sales} than={span[2]} /></dd></div>
              <div><dt>Profit</dt><dd class="num">{money(now.profit)}<small>Only products with a cost</small></dd></div>
              <div><dt>Sales</dt><dd class="num">{now.deals}<small>{now.deals ? `${money(Math.round(now.sales / now.deals))} on average` : 'None yet'}</small></dd></div>
              <div><dt>Where</dt><dd><ul><li><span>Online</span><b class="num">{money(now.online)}</b></li><li><span>At the counter</span><b class="num">{money(now.shop)}</b></li><li><span>Repairs</span><b class="num">{money(now.repairs)}</b></li></ul></dd></div>
            </dl>
            <Bars days={sales.days} />
          </>
        )}
      </section>

      <div class="dk-two">
        <section><h2>Sold most</h2>
          {sales?.top.length ? <ol class="dk-rank">{sales.top.map((t) => <li key={t.name}><span>{t.name}</span><small class="num">{t.quantity} sold</small><b class="num">{money(Number(t.sales))}</b></li>)}</ol> : <p class="soft">Nothing sold in this period yet.</p>}
        </section>
        <section><h2>Running low</h2>
          {low.length ? <ul class="dk-rank">{low.slice(0, 6).map((p) => <li key={p.id}><span>{nameOf(p)}</span><b class="num" data-low>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</b></li>)}</ul> : <p class="soft">{data.products.length ? 'Everything is well stocked.' : 'No products yet.'}</p>}
          {low.length > 0 && <button class="link" type="button" onClick={() => go('Stock', 'low')}>Restock</button>}
        </section>
      </div>

      {missing.length > 0 && (
        <section class="dk-missing"><h2>Still to fill in</h2><p>The site leaves these out until you add them.</p>
          <ul>{missing.map(([, text, area, show]) => <li key={text}><button class="link" type="button" onClick={() => go(area, show)}>{text}</button></li>)}</ul>
        </section>
      )}
    </>
  );
}

function Change({ now, before, than }: { now: number; before: number; than: string }) {
  if (before <= 0) return <small>{now > 0 ? `Nothing sold ${than}` : `The same as ${than}`}</small>;
  const percent = Math.round(((now - before) / before) * 100);
  return <small>{percent === 0 ? `The same as ${than}` : `${Math.abs(percent)}% ${percent > 0 ? 'more' : 'less'} than ${than}`}</small>;
}

/** The next round number for the top of the chart: 1, 2, 2.5 or 5 with zeros. */
const roundUp = (n: number) => {
  const zeros = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].find((m) => m * zeros >= n)! * zeros;
};

/** Sales per day for a month. Point at a day, or read the table underneath with a screen reader. */
function Bars({ days }: { days: Sales['days'] }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(0, ...days.map((d) => d.sales));
  if (!most) return <p class="soft">No sales in the last 30 days. Online orders, sales you record under Stock and collected repairs add up here.</p>;
  const top = roundUp(most);
  const point = (e: PointerEvent) => {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setAt(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * days.length))));
  };
  const day = at === null ? null : days[at];
  return (
    <figure class="dk-chart">
      <figcaption>Each day of the last 30</figcaption>
      <div class="dk-plot">
        {[top, top / 2, 0].map((v) => <span class="dk-grid num" key={v} style={`bottom:${(v / top) * 100}%`}><span>{money(v)}</span></span>)}
        <div class="dk-bars" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} aria-hidden="true">
          {days.map((d, i) => <span key={d.day} data-on={i === at || undefined}><i style={`height:${(Math.max(0, d.sales) / top) * 100}%`} /></span>)}
          {day && <p class="dk-tip" style={`left:${((at! + 0.5) / days.length) * 100}%`} data-side={at! < 5 ? 'start' : at! > 24 ? 'end' : undefined}><b class="num">{money(day.sales)}</b>{niceDate(day.day)}<br />{count(day.deals, 'sale', 'sales')}</p>}
        </div>
      </div>
      <p class="dk-ends" aria-hidden="true"><span>{niceDate(days[0].day)}</span><span>Today</span></p>
      <div class="sr"><table><caption>Sales per day</caption><thead><tr><th scope="col">Day</th><th scope="col">Sold</th></tr></thead><tbody>{days.filter((d) => d.deals).map((d) => <tr key={d.day}><th scope="row">{niceDate(d.day)}</th><td>{money(d.sales)}</td></tr>)}</tbody></table></div>
    </figure>
  );
}
