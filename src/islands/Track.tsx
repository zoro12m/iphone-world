import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { linkCard } from '~/client/card';
import { dropRefs, keepRef, myDetails, myRefs, type Ref } from '~/client/mine';
import { send, type SendError } from '~/client/send';
import { whatsappLink } from '~/config/shop';
import { asides, orderSteps, repairName, repairSteps, statusText, tradeInSteps } from '~/config/services';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { payName, whyCancelled } from '~/lib/pay';
import { plainDigits } from '~/lib/phone';
import { CardLine } from './GiftCard';
import { ChangeIt, HowWasIt, NotRight, type Asked } from './TrackTell';
import { Field, Ico, need, niceDate, Note, useKept, useSubmit, values } from './ui';
import './track.css';

export interface Found {
  kind: 'order' | 'repair' | 'trade_in';
  number: string;
  status: string;
  created_at: string;
  updated_at: string;
  history: { status: string; at: string; /** The price they said yes or no to. */ amount?: number }[];
  subtotal?: number;
  discount?: number;
  delivery_fee?: number;
  total?: number;
  has_price_on_request?: boolean;
  payment_method?: string;
  /** How they pay, and since when it is paid. */
  pay_how?: string;
  paid_on?: string | null;
  /** When it comes, in the words of the shop, and where the courier shows it. */
  expected?: string;
  courier_url?: string;
  cancel_reason?: string;
  best_time?: string | null;
  rating?: number | null;
  warranty_until?: string | null;
  items?: { name: string; qty: number; storage: string | null; color: string | null; unit_price: number; price_on_request: boolean; note?: string; returned?: number; refunded?: number; warranty_until?: string | null }[];
  model?: string;
  storage?: string;
  services?: string[];
  estimate?: number | null;
  quote?: number | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  estimate_low?: number;
  estimate_high?: number;
  offer?: number | null; offer_until?: string | null;
  wanted?: string | null;
}

const next: Record<string, string> = {
  pending: 'We will call you to confirm the order.',
  confirmed: 'We are getting it ready.',
  out_for_delivery: 'It is on its way. Keep your phone near you and have the cash ready.',
  delivered: 'It is yours. Contact us if anything is not right.',
  booked: 'We call you to confirm the day. Wait for that before you come.',
  visit_confirmed: 'Bring the phone in on this day. Back it up first if you can.',
  received: 'We have your phone and will check it next.',
  diagnosing: 'We are finding out exactly what is wrong.',
  waiting_approval: 'We have a price for you. We start only after you say yes.',
  repairing: 'We are working on it now.',
  ready: 'It is fixed. Come and collect it.',
  collected: 'All done. Contact us if the problem comes back.',
  requested: 'We are preparing your offer.',
  offered: 'We have an offer for you. Say yes here, then bring the phone in.',
  accepted: 'Bring the phone in. Turn off Find My before you hand it over.',
  completed: 'This trade-in is finished.',
  cancelled: 'This was cancelled. Contact us if you did not expect that.',
  declined: 'This trade-in was not taken further.',
};

/** What they said to the price that stands there now. An answer to an older price does not count any more. */
const answered = (f: Found) => { const last = f.history.findLast((h) => h.status.startsWith('price_')); return f.status === 'waiting_approval' && last && Number(last.amount) === Number(f.quote) ? last.status : null; };
const word = (f: Found) => {
  if (f.has_price_on_request && f.status === 'pending') return 'We call you first with the price that is still open. Nothing is final until you say yes.';
  if (f.status === 'cancelled' && whyCancelled(f.cancel_reason)) return whyCancelled(f.cancel_reason);
  if (f.status === 'confirmed' && f.history.at(-1)?.status === 'not_home') return 'We came, and nobody was there. Choose another time, and we come again.';
  if (f.status === 'out_for_delivery' && (f.paid_on || (f.pay_how && f.pay_how !== 'cash'))) return 'It is on its way. Keep your phone near you.';
  const said = answered(f);
  return said === 'price_yes' ? 'You said yes to the price. We start, and you see here when it is ready.' : said === 'price_no' ? 'You said no to the price, so we do not repair it. Did you change your mind? Write to us.' : next[f.status];
};

/** Steps that only some customers pass through are left out until they happen. */
function stepsFor(f: Found): string[] {
  const seen = new Set(f.history.map((h) => h.status));
  if (f.status === 'cancelled' || f.status === 'declined') return [...new Set([...f.history.map((h) => h.status).filter((s) => !asides.includes(s)), f.status])];
  if (f.kind === 'order') return f.payment_method === 'pickup' ? orderSteps.filter((s) => s !== 'out_for_delivery' || seen.has(s)) : orderSteps;
  if (f.kind === 'repair') return repairSteps.filter((s) => seen.has(s) || f.status === s || (s !== 'waiting_approval' && (s !== 'visit_confirmed' || f.status === 'booked')));
  return tradeInSteps;
}

function Vehicle({ kind }: { kind: Found['kind'] }) {
  if (kind !== 'order')
    return <svg viewBox="0 0 34 60" class="vehicle phone" aria-hidden="true"><rect x="1.500" y="1.500" width="31" height="57" rx="8" fill="#1c1c1c" stroke="#fff" stroke-width="3" /><rect x="12" y="6" width="10" height="3.500" rx="1.750" fill="#5a5e5c" /><path d="M4 46C14 44 24 36 30 24v23a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8Z" fill="#a7ca28" /></svg>;
  return (
    <svg viewBox="0 0 96 46" class="vehicle" aria-hidden="true">
      <rect x="1" y="2" width="62" height="34" rx="4" fill="#1c1c1c" /><path d="M20 36C34 30 46 18 50 2" fill="none" stroke="#a7ca28" stroke-width="3" />
      <path d="M65 9h13c3 0 5 1 7 4l5 8c4 1 5 3 5 6v9H65Z" fill="#a7ca28" /><path d="M70 13h8c2 0 3 0 4 2l4 7H70Z" fill="#1c1c1c" />
      {[16, 32, 80].map((x) => <g key={x}><circle cx={x} cy="38" r="7" fill="#1c1c1c" stroke="#fff" stroke-width="2" /><circle cx={x} cy="38" r="2.500" fill="#d6dad8" /></g>)}
    </svg>
  );
}

export function Journey({ found: f, children }: { found: Found; /** A question to them, right under what it is about. */ children?: ComponentChildren }) {
  const steps = stepsFor(f);
  const now = Math.max(0, steps.indexOf(f.status));
  const stopped = f.status === 'cancelled' || f.status === 'declined';
  const unpriced = f.items?.filter((i) => i.price_on_request) ?? [];
  const paid = f.status === 'delivered' || Boolean(f.paid_on), back = f.items?.reduce((n, i) => n + Number(i.refunded ?? 0), 0) ?? 0, before = f.pay_how && f.pay_how !== 'cash' ? payName(f.pay_how) : '';
  const at = (s: string) => f.history.findLast((h) => h.status === s)?.at;
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMoved(true), 120);
    return () => clearTimeout(t);
  }, []);
  return (
    <section class="journey" data-stopped={stopped} aria-label={`Progress of ${f.number}`}>
      <p class="journey-ref num">{f.number}</p>
      <h2>{statusText[f.status] ?? f.status}</h2>
      <p class="journey-next">{word(f)}</p>
      {children}
      <ol class="road" style={{ '--n': steps.length, '--at': moved ? now : 0 }}>
        <span class="road-done" aria-hidden="true" />
        <span class="road-now" aria-hidden="true"><Vehicle kind={f.kind} /></span>
        {steps.map((s, i) => (
          <li key={s} data-done={i <= now} aria-current={i === now ? 'step' : undefined}>
            <i aria-hidden="true" /><b>{statusText[s] ?? s}</b>{at(s) && <time dateTime={at(s)}>{niceDate(at(s)!)}</time>}
          </li>
        ))}
      </ol>
      <dl>
        {f.expected && !over.has(f.status) && <div><dt>It comes</dt><dd>{f.expected}{f.courier_url && f.status === 'out_for_delivery' && <> <a class="link" href={f.courier_url} target="_blank" rel="noopener">See where it is</a></>}</dd></div>}
        {!f.expected && f.courier_url && f.status === 'out_for_delivery' && <div><dt>On the way</dt><dd><a class="link" href={f.courier_url} target="_blank" rel="noopener">See where it is</a></dd></div>}
        {f.best_time && !over.has(f.status) && <div><dt>A good time for you</dt><dd>{f.best_time}</dd></div>}
        {f.items?.map((i, n) => <div key={`${n}${i.name}`}><dt>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}{i.note && <small>{i.note}</small>}{Number(i.returned) > 0 && <small>{i.returned === i.qty ? 'Came back' : `${i.returned} came back`}</small>}{i.warranty_until && <small>Warranty until {niceDate(i.warranty_until)}</small>}</dt><dd>{[i.storage, i.color].filter(Boolean).join(', ')} <span class="num">{i.price_on_request ? 'Price to agree' : Number(i.unit_price) === 0 ? 'A gift' : money(Number(i.unit_price) * i.qty)}</span></dd></div>)}
        {Number(f.discount) > 0 && <div><dt>Discount</dt><dd class="num">{money(-Number(f.discount))}</dd></div>}
        {Number(f.delivery_fee) > 0 && <div><dt>Delivery</dt><dd class="num">{money(Number(f.delivery_fee))}</dd></div>}
        {f.total != null && !(unpriced.length && unpriced.length === f.items?.length) && f.status !== 'cancelled' && <div><dt>{unpriced.length ? 'So far, without the open price' : paid ? 'Paid' : before ? `To send with ${before}` : f.payment_method === 'pickup' ? 'To pay at the shop' : 'To pay in cash'}</dt><dd class="num">{money(Number(f.total))}</dd></div>}
        {back > 0 && <div><dt>You got back</dt><dd class="num">{money(back)}</dd></div>}
        {f.model && <div><dt>Phone</dt><dd>{[f.model, f.storage].filter(Boolean).join(', ')}</dd></div>}
        {f.services && <div><dt>Repair</dt><dd>{f.services.map(repairName).join(', ')}</dd></div>}
        {f.kind === 'repair' && f.preferred_date && <div><dt>{f.status === 'booked' ? 'Day you asked for' : 'Your visit'}</dt><dd>{niceDate(f.preferred_date)}{f.preferred_time ? `, ${f.preferred_time.toLowerCase()}` : ''}</dd></div>}
        {f.quote != null ? <div><dt>Price{f.warranty_until && <small>Warranty until {niceDate(f.warranty_until)}</small>}</dt><dd class="num">{money(Number(f.quote))}</dd></div> : f.estimate != null && <div><dt>Estimate</dt><dd class="num">{money(Number(f.estimate))}</dd></div>}
        {f.wanted && <div><dt>You would like</dt><dd>{f.wanted}</dd></div>}
        {f.offer != null ? <div><dt>Our offer{f.offer_until && f.status === 'offered' && <small>{f.offer_until < shopDay() ? `Ended ${niceDate(f.offer_until)}. Ask us for a new one` : `Until ${niceDate(f.offer_until)}`}</small>}</dt><dd class="num">{money(Number(f.offer))}</dd></div> : f.estimate_high != null && Number(f.estimate_high) > 0 && <div><dt>Estimate</dt><dd class="num">{money(Number(f.estimate_low))} to {money(Number(f.estimate_high))}</dd></div>}
      </dl>
    </section>
  );
}

interface Question { ask: string; yes?: string; no?: string; /** Said before something is cancelled. */ cancel?: [button: string, sure: string]; amount?: number }
/** What a customer can settle here without calling: a price, an offer, or that they do not need it any more. Once the shop has started, they talk to it. */
function questionOf(f: Found): Question | null {
  if (f.kind === 'repair' && f.status === 'waiting_approval' && f.quote != null && !answered(f)) return { ask: `Shall we repair it for ${money(Number(f.quote))}?`, yes: 'Yes, repair it', no: 'No, leave it', amount: Number(f.quote) };
  // After its last day the shop says first whether the offer still stands.
  if (f.kind === 'trade_in' && f.status === 'offered' && f.offer != null && !(f.offer_until && f.offer_until < shopDay())) return { ask: `Do you take ${money(Number(f.offer))} for your ${f.model}?`, yes: 'Yes, I take it', no: 'No, thank you', amount: Number(f.offer) };
  if (f.kind === 'order' && f.status === 'pending') return { ask: 'Do you not need it any more?', cancel: ['Cancel this order', 'Cancel the whole order?'] };
  if (f.kind === 'repair' && ['booked', 'visit_confirmed'].includes(f.status)) return { ask: 'Can you not come?', cancel: ['Cancel this visit', 'Cancel the visit?'] };
  if (f.kind === 'trade_in' && f.status === 'requested') return { ask: 'Do you not want an offer any more?', cancel: ['Cancel this request', 'Cancel the request?'] };
  return null;
}

function Answer({ found, asked, onSaid, onLate }: { found: Found; asked: Asked; onSaid(f: Found): void; onLate(): void }) {
  const [sure, setSure] = useState(false);
  const { busy, message, run } = useSubmit();
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (sure) back.current?.focus(); }, [sure]);
  const q = questionOf(found);
  if (!q) return null;
  const say = (answer: 'yes' | 'no' | 'cancel') => void run(async () => {
    try { onSaid(await send<Found>('answer', { ...asked, answer, amount: q.amount ?? null })); } catch (error) {
      if ((error as SendError).code === 'answer_late') onLate();
      throw error;
    }
  });
  return (
    <section class="tr-say" data-asks={q.yes ? 'true' : undefined} aria-label={q.ask}>
      {(q.yes || sure) && <h3>{sure ? q.cancel![1] : q.ask}</h3>}
      <p class="row">{q.yes ? <><button class="btn" type="button" disabled={busy} onClick={() => say('yes')}>{busy ? 'Sending' : q.yes}</button><button class="btn quiet" type="button" disabled={busy} onClick={() => say('no')}>{q.no}</button></>
        : sure ? <><button class="btn" type="button" disabled={busy} onClick={() => say('cancel')}>{busy ? 'Sending' : 'Yes, cancel it'}</button><button class="btn quiet" type="button" ref={back} disabled={busy} onClick={() => setSure(false)}>Keep it</button></>
        : <>{q.ask} <button class="link" type="button" onClick={() => setSure(true)}>{q.cancel![0]}</button></>}</p>
      {message && <Note>{message}</Note>}
    </section>
  );
}

/** Nothing changes any more after these. */
const over = new Set(['delivered', 'collected', 'completed', 'cancelled', 'declined']);
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const tidy = (ref: string) => ref.trim().toUpperCase().replace(/^(IW|RP|TI)[\s-]*/, '$1-');

/** `opened`: what the link of a customer opened, already drawn by the server. Then nobody has to type anything. */
export default function Track({ giftCard, whatsapp, review, opened }: { giftCard: boolean; whatsapp: string | null; /** Where they can write a review on Google. */ review: string | null; opened: { found: Found; key: string } | null }) {
  const [ref, setRef] = useState('');
  const [found, setFound] = useState<Found | null>(opened?.found ?? null);
  const [typing, setTyping] = useState(!opened);
  const [refs, setRefs] = useState<Ref[]>([]);
  const [at, setAt] = useState('');
  const asked = useRef<Asked | null>(opened && { number: opened.found.number, phone: null, key: opened.key });
  const { busy, message, fields, form, run } = useSubmit();
  // Before anybody can type: after the first picture it would take away their first letter. Without a reference in the link it is the newest one of this device.
  useLayoutEffect(() => {
    const mine = myRefs();
    setRefs(mine);
    setRef(new URLSearchParams(location.search).get('ref') ?? mine[0]?.number ?? '');
    if (opened) { setAt(now()); keepRef(opened.found.number); }
  }, []);
  useKept(form, 'track', ['phone'], [typing], { phone: myDetails()?.phone });

  const show = (result: Found) => { setFound(result); setAt(now()); };
  const find = (question: { number: string; phone: string }, move: boolean) => run(async () => {
    need({ number: question.number.length < 4 && 'Enter your reference, like IW-7K2MQX.', phone: plainDigits(question.phone).replace(/\D/g, '').length < 6 && 'Enter the phone number you gave us.' });
    setFound(null);
    const result = await send<Found>('track', question);
    show(result);
    asked.current = { ...question, key: null };
    keepRef(result.number);
    setRefs(myRefs());
    // The same two answers open the gift card of this number.
    if (giftCard && result.kind === 'order') void linkCard(question.number, question.phone).catch(() => {});
    history.replaceState(history.state, '', `/track?ref=${result.number}`);
    if (move) requestAnimationFrame(() => document.querySelector('.journey')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  });
  const look = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void find({ number: tidy(v.number), phone: v.phone }, true);
  };
  // Straight from the thank-you page, or after a reload: both answers are known in this tab, so nobody types them again.
  useEffect(() => {
    if (opened) return;
    const phone = form.current?.querySelector<HTMLInputElement>('[name=phone]')?.value, number = new URLSearchParams(location.search).get('ref');
    if (number && phone) void find({ number: tidy(number), phone }, false);
  }, []);
  // The page stays true while it is open: it asks again every two minutes, and when somebody comes back to it. Quietly, and only as long as something can change.
  useEffect(() => {
    if (!found || over.has(found.status)) return;
    let last = Date.now();
    const again = () => {
      if (document.hidden || Date.now() - last < 55_000 || !asked.current) return;
      last = Date.now();
      send<Found>('track', asked.current).then(show, () => {});
    };
    const t = setInterval(again, 120_000);
    document.addEventListener('visibilitychange', again);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', again); };
  }, [found]);

  const chat = found && whatsappLink({ whatsapp }, `Hello iPhone World, I have a question about ${found.number}: `);
  const thing = found?.kind === 'order' && found.status === 'delivered' ? found.items?.[0]?.name : undefined;
  const first = Boolean(found && questionOf(found)?.yes), answer = found && asked.current && <Answer key={found.number + found.status} found={found} asked={asked.current} onSaid={show} onLate={() => void send<Found>('track', asked.current).then(show, () => {})} />;
  return (
    <div class="tr">
      {typing && <form method="post" onSubmit={look} ref={form} noValidate>
        <Field label="Reference" name="number" value={ref} onInput={(e) => setRef((e.target as HTMLInputElement).value)} placeholder="IW-7K2MQX" autocomplete="off" autocapitalize="characters" spellcheck={false} error={fields.number} required />
        <Field label="Phone number you gave us" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
        <button class="btn" disabled={busy}>{busy ? 'Looking' : 'Find it'}</button>
        {refs.length > 0 && (refs.length > 1 || refs[0].number !== tidy(ref)) && (
          <div class="tr-mine"><p>Sent from this device</p><ul>{refs.map((r) => <li key={r.number}><button class="btn small quiet num" type="button" aria-pressed={tidy(ref) === r.number} onClick={() => { setRef(r.number); form.current?.querySelector<HTMLInputElement>('[name=phone]')?.focus(); }}>{r.number}</button></li>)}</ul>
            <button class="link" type="button" onClick={() => { dropRefs(); setRefs([]); }}>Forget these</button></div>
        )}
        {message && <Note>{message} <a class="link" href="/contact">Lost your reference? Ask us</a></Note>}
      </form>}
      <div aria-live="polite">{found && <Journey found={found} key={found.number + found.updated_at}>{first && answer}</Journey>}</div>
      {found && asked.current && <div class="tr-tells" key={found.number}>
        <HowWasIt found={found} asked={asked.current} onSaid={show} review={review} />
        <ChangeIt found={found} asked={asked.current} onSaid={show} />
        <NotRight found={found} asked={asked.current} onSaid={show} />
        {['delivered', 'collected'].includes(found.status) && <p><button class="link" type="button" onClick={() => window.print()}>Print it, or save it as a receipt</button></p>}
      </div>}
      {!first && answer}
      {found && (
        <div class="tr-next">
          {!over.has(found.status) && <p class="soft">Looked up at <span class="num">{at}</span>. This page looks again by itself while it is open.</p>}
          <p class="row">{chat ? <a class="btn line" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Ask about it</a> : <a class="btn line" href={`/contact?${new URLSearchParams({ ref: found.number })}`}>Ask about it</a>}
            {thing && <a class="btn quiet" href={`/shop?${new URLSearchParams({ q: thing })}`}>Buy it again</a>}</p>
          {!typing && <p><button class="link" type="button" onClick={() => { setTyping(true); setFound(null); setRef(''); asked.current = null; history.replaceState(history.state, '', '/track'); }}>Look up another one</button></p>}
        </div>
      )}
      {giftCard && found?.kind === 'order' && <CardLine number={found.number} />}
    </div>
  );
}
