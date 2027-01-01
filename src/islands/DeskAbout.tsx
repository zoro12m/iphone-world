import { useEffect, useState } from 'preact/hooks';
import { own } from '~/lib/bidi';
import { shopDay } from '~/lib/day';
import { openMinutes, readHours } from '~/lib/hours';
import { money } from '~/lib/money';
import { payName, payWays } from '~/lib/pay';
import { dayName, onDay, say, touched, when } from './desk-parts';
import { closed, followLink, type Booking, type DeskData, type Order, type Part, type Person, type Trade } from './desk-types';
import { chat, Field, Ico, Note, useSubmit, values } from './ui';

export type Kind = 'order' | 'repair' | 'trade_in';
const DAY = 86_400_000;
export const isPaid = (o: Order) => Boolean(o.paid_on) || o.status === 'delivered';
/** What the driver collects: nothing when the money is here already. */
export const toCollect = (o: Order) => (o.paid_on ? 0 : Number(o.total));

/** What the customer wrote down for this order, each in one line. */
export function Facts({ order: o }: { order: Order }) {
  const f = o.facts ?? {};
  const lines: [string, string | undefined][] = [['A good time', f.best_time], ['Another number', f.second_phone], ['Change for', f.change_for], ['For', f.for_name && [f.for_name, f.for_phone].filter(Boolean).join(', ')], ['Their number', f.for_name ? undefined : f.for_phone]];
  const there = lines.filter(([, v]) => v);
  return <>{there.map(([name, v]) => <p key={name}>{name}: <b>{own(v!)}</b></p>)}{f.offers && <p class="soft">Wants to hear about offers on WhatsApp</p>}</>;
}

/** What stands there already, above the form that changes it: when it comes, how it is paid, who looks after it. */
function Now({ row, kind }: { row: Order | Booking | Trade; kind: Kind }) {
  const o = kind === 'order' ? (row as Order) : null, pay = kind === 'trade_in' ? '' : (row as Order).pay_how, until = kind === 'trade_in' ? (row as Trade).offer_until : null;
  const lines = [
    o?.paid_on ? `Paid ${onDay(o.paid_on)}${pay === 'other' ? '' : pay === 'cash' ? ' in cash' : ` with ${payName(pay)}`}` : pay && pay !== 'cash' && (closed.has(row.status) ? `Paid with ${payName(pay)}` : `Pays with ${payName(pay)}. Not here yet`),
    o?.expected && !closed.has(o.status) && `Comes ${o.expected}`,
    until && `The offer ${until < shopDay() ? 'ended' : 'stands until'} ${onDay(until)}`,
    row.responsible && `${row.responsible} looks after it`,
    row.remind_at && `Reminder ${onDay(row.remind_at)}, ${when(row.remind_at).split(', ').at(-1)}${row.remind_text ? `: ${row.remind_text}` : ''}`,
  ].filter(Boolean);
  return lines.length ? <ul class="dk-setup">{lines.map((l) => <li key={String(l)}>{l}</li>)}{o?.courier_url && !closed.has(o.status) && <li><a class="link" href={o.courier_url} target="_blank" rel="noopener">Where the courier is</a></li>}</ul> : null;
}

/** A moment, as a box for day and time wants it, by the clock of the device. */
const local = (iso: string) => { const d = new Date(iso); return `${d.toLocaleDateString('en-CA')}T${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`; };

/** What the desk keeps next to an order, a repair or a trade-in: the payment, when it comes, who looks after it, and a reminder. Behind one line, because most need none of it. */
export function About({ row, kind, data, save }: { row: Order | Booking | Trade; kind: Kind } & Part) {
  const [open, setOpen] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  const o = kind === 'order' ? (row as Order) : null, over = closed.has(row.status), people = [...new Set([...data.people, row.responsible].filter(Boolean))];
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await save({
        type: 'about', kind, number: row.number,
        ...(kind !== 'trade_in' && { pay_how: v.pay_how }), ...(o && { paid_on: v.paid_on || null }), ...(o && !over && { expected: v.expected, courier_url: v.courier_url }),
        ...(kind === 'trade_in' && { offer_until: v.offer_until || null }), ...(kind === 'repair' && { came_in: v.came_in }), ...(people.length > 1 && { responsible: v.responsible }), remind_at: v.remind_at ? new Date(v.remind_at).toISOString() : null, remind_text: v.remind_text,
      });
      say(`${row.number} is saved`);
      setOpen(false);
    });
  };
  const at = (days: number, hour: number) => { const d = new Date(Date.now() + days * DAY); d.setHours(hour, 0, 0, 0); return local(d.toISOString()); };
  const put = (value: string) => { const box = form.current!.elements.namedItem('remind_at') as HTMLInputElement; box.value = value; form.current!.setAttribute('data-dirty', ''); };
  return (
    <section class="dk-about"><Now row={row} kind={kind} />
      {!open ? <button class="link" type="button" onClick={() => setOpen(true)}>{kind === 'order' ? 'Payment, arrival and reminder' : kind === 'repair' ? 'State of the phone, payment and reminder' : 'Last day of the offer and reminder'}</button>
        : <form method="post" class="dk-fix" ref={form} noValidate onSubmit={submit} onInput={touched}>
          {kind !== 'trade_in' && <div class="dk-half"><Field label="How they pay" name="pay_how" defaultValue={(row as Order).pay_how ?? 'cash'} error={fields.pay_how}>{Object.entries(payWays).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</Field>
            {o && <Field label="Paid before, on" name="paid_on" type="date" max={shopDay()} defaultValue={o.paid_on ?? ''} hint="Empty: they pay when they get it." error={fields.paid_on} />}</div>}
          {o && !over && <><Field label="When it comes (the customer sees it)" name="expected" maxLength={80} placeholder="Tuesday between 4 and 6" defaultValue={o.expected} error={fields.expected} />
            <Field label="Link of the courier (the customer sees it)" name="courier_url" inputMode="url" placeholder="https://" defaultValue={o.courier_url} error={fields.courier_url} /></>}
          {kind === 'trade_in' && <Field label="The offer stands until (the customer sees it)" name="offer_until" type="date" defaultValue={(row as Trade).offer_until ?? ''} hint="Empty: it has no last day. We remind you two days before." error={fields.offer_until} />}
          {kind === 'repair' && <Field area label="The phone when it came in (stands on the paper)" name="came_in" maxLength={500} placeholder="Crack at the corner, scratches on the back" defaultValue={(row as Booking).came_in} error={fields.came_in} />}
          {people.length > 1 && <Field label="Who looks after it" name="responsible" defaultValue={row.responsible} error={fields.responsible}><option value="">Nobody in particular</option>{people.map((p) => <option key={p} value={p}>{p}</option>)}</Field>}
          <Field label="Remind us on" name="remind_at" type="datetime-local" defaultValue={row.remind_at ? local(row.remind_at) : ''} error={fields.remind_at} />
          <p class="dk-links"><button class="btn small quiet" type="button" onClick={() => put(at(0, Math.min(23, new Date().getHours() + 2)))}>In 2 hours</button><button class="btn small quiet" type="button" onClick={() => put(at(1, 10))}>Tomorrow at 10</button>{row.remind_at && <button class="link" type="button" onClick={() => put('')}>No reminder</button>}</p>
          <Field label="What for (only staff see it)" name="remind_text" maxLength={200} placeholder="Call about the colour" defaultValue={row.remind_text} error={fields.remind_text} />
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <p class="dk-links"><button class="btn small" disabled={busy}>{busy ? 'Saving' : 'Save'}</button><button class="btn small quiet" type="button" onClick={() => setOpen(false)}>Cancel</button></p>
        </form>}
    </section>
  );
}

const moods = ['', 'Not good', 'All right', 'Very good'];
/** What the customer said about it, and the question a week later for those who said nothing. */
export function HowWas({ row, kind, data, save, thing }: { row: Order | Booking; kind: Kind; thing: string } & Part) {
  if (!['delivered', 'collected'].includes(row.status)) return null;
  const ask = askNow(row), review = data.settings.reviewUrl;
  const text = `Hello ${row.customer_name}, this is iPhone World. Is everything good with your ${thing}? You can tell us with one tap here: ${followLink(row)}${review ? ` Or write a review on Google: ${review}` : ''}`;
  const done = () => void save({ type: 'about', kind, number: row.number, asked: true }).catch(() => {});
  if (!row.rating && !ask) return null;
  return (
    <section class="dk-rated">
      {row.rating ? <><h3>They said: {moods[row.rating]}</h3>{row.rating_said && <blockquote>{row.rating_said}</blockquote>}
        {row.rating_name && row.rating_said && <p class="soft">The website may show this with the name {own(row.rating_name)}. <a class="link" href="#Website/reviews">Put it on the website</a></p>}
        {row.rating === 1 && !row.asked_at && <p class="dk-links"><a class="btn small" href={chat(row.phone, `Hello ${row.customer_name}, this is iPhone World. We are sorry about your ${thing}. How can we put it right?`)} target="_blank" rel="noopener" onClick={done}>Write to them</a><button class="btn small quiet" type="button" onClick={done}>We talked already</button></p>}</>
        : <><h3>It is a week ago. Ask how it is.</h3><p class="dk-links"><a class="btn small" href={chat(row.phone, text)} target="_blank" rel="noopener" onClick={done}><Ico name="whatsapp" size={18} />Ask on WhatsApp</a><button class="btn small quiet" type="button" onClick={done}>Not this one</button></p></>}
    </section>
  );
}

/** Since when somebody has it. */
const since = (row: Order | Booking) => Date.parse(('delivered_at' in row && row.delivered_at) || [...(row.history ?? [])].reverse().find((h) => h.status === row.status)?.at || row.updated_at);
/** One to three weeks after they got it, and nobody asked yet. */
export const askNow = (row: Order | Booking) => { const days = (Date.now() - since(row)) / DAY; return ['delivered', 'collected'].includes(row.status) && !row.rating && !row.asked_at && days >= 7 && days < 21; };
export const unhappy = (row: Order | Booking) => row.rating === 1 && !row.asked_at;
/** Whose reminder has come. */
export const isDue = (row: Person) => Boolean(row.remind_at) && Date.parse(row.remind_at!) <= Date.now() && !closed.has(row.status);
/** An offer nobody answered, two days before it ends and until somebody does something about it. */
export const offerEnds = (t: Trade, now = Date.now()) => t.status === 'offered' && Boolean(t.offer_until) && t.offer_until! <= shopDay(new Date(now + 2 * DAY));

/** What a customer is waiting for, and how badly: 1 is soon, 2 is too long. Counted in opening hours, so an order of the night is not late in the morning. */
export function waits(row: Person, data: Pick<DeskData, 'settings'>): { level: 1 | 2; text: string } | null {
  const days = Math.floor((Date.now() - Date.parse(row.updated_at)) / DAY);
  if (row.status === 'ready') return days < 3 ? null : { level: days >= 30 ? 2 : 1, text: `Ready for ${days} days` };
  if (!['pending', 'booked', 'requested'].includes(row.status)) return null;
  const from = Date.parse(row.created_at), all = Math.floor((Date.now() - from) / 3_600_000), hours = Math.floor(openMinutes(from, Date.now(), readHours(data.settings.hoursEn.split('\n').filter(Boolean)), data.settings.daysOff) / 60);
  if (hours < 2) return null;
  return { level: all >= 24 ? 2 : 1, text: all >= 48 ? `Waits ${Math.floor(all / 24)} days` : `Waits ${hours} hours` };
}

/** An order nobody confirmed keeps its goods from everybody else. */
export const Holds = ({ order: o, data }: { order: Order } & Pick<Part, 'data'>) => {
  if (o.status !== 'pending') return null;
  const days = Math.floor((Date.now() - Date.parse(o.created_at)) / DAY), over = data.settings.callOver;
  return <>{days >= 2 && <p class="notice">This waits for {days} days, and what is in it cannot be sold to anybody else. Call them today, or cancel it.</p>}
    {over > 0 && Number(o.total) >= over && <p class="notice">This is over {money(over)}. Call them before it leaves the shop.</p>}</>;
};

/** Messages that wait for more than two open hours. */
export const lateMessage = (at: string, { settings: s }: DeskData) => openMinutes(Date.parse(at), Date.now(), readHours(s.hoursEn.split('\n').filter(Boolean)), s.daysOff) >= 120;

/** When it was, for lists of reminders. */
export const remindLine = (row: Person) => (row.remind_at ? `${dayName(row.remind_at)}${row.remind_text ? `: ${row.remind_text}` : ''}` : undefined);

/** Draws itself again every minute, so a reminder or a colour does not wait for somebody to touch the page. */
export function useMinute() {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60_000); return () => clearInterval(t); }, []);
}
