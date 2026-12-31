import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { linkCard } from '~/client/card';
import { dropRefs, keepRef, myDetails, myRefs, type Ref } from '~/client/mine';
import { send } from '~/client/send';
import { whatsappLink } from '~/config/shop';
import { orderSteps, repairName, repairSteps, statusText, tradeInSteps } from '~/config/services';
import { money } from '~/lib/money';
import { plainDigits } from '~/lib/phone';
import { CardLine } from './GiftCard';
import { Field, Ico, need, niceDate, Note, useKept, useSubmit, values } from './ui';
import './track.css';

export interface Found {
  kind: 'order' | 'repair' | 'trade_in';
  number: string;
  status: string;
  created_at: string;
  updated_at: string;
  history: { status: string; at: string }[];
  subtotal?: number;
  discount?: number;
  delivery_fee?: number;
  total?: number;
  has_price_on_request?: boolean;
  payment_method?: string;
  items?: { name: string; qty: number; storage: string | null; color: string | null; unit_price: number; price_on_request: boolean }[];
  model?: string;
  storage?: string;
  services?: string[];
  estimate?: number | null;
  quote?: number | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  estimate_low?: number;
  estimate_high?: number;
  offer?: number | null;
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
  offered: 'We have an offer for you. Bring the phone in to accept it.',
  accepted: 'Bring the phone in. Turn off Find My before you hand it over.',
  completed: 'This trade-in is finished.',
  cancelled: 'This was cancelled. Contact us if you did not expect that.',
  declined: 'This trade-in was not taken further.',
};

/** Steps that only some customers pass through are left out until they happen. */
function stepsFor(f: Found): string[] {
  const seen = new Set(f.history.map((h) => h.status));
  if (f.status === 'cancelled' || f.status === 'declined') return [...new Set([...f.history.map((h) => h.status), f.status])];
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

export function Journey({ found: f }: { found: Found }) {
  const steps = stepsFor(f);
  const now = Math.max(0, steps.indexOf(f.status));
  const stopped = f.status === 'cancelled' || f.status === 'declined';
  const unpriced = f.items?.filter((i) => i.price_on_request) ?? [];
  const paid = f.status === 'delivered';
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
      <p class="journey-next">{f.has_price_on_request && f.status === 'pending' ? 'We call you first with the price that is still open. Nothing is final until you say yes.' : next[f.status]}</p>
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
        {f.items?.map((i) => <div key={i.name + i.storage + i.color}><dt>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}</dt><dd>{[i.storage, i.color].filter(Boolean).join(', ')} <span class="num">{i.price_on_request ? 'Price to agree' : money(Number(i.unit_price) * i.qty)}</span></dd></div>)}
        {Number(f.discount) > 0 && <div><dt>Discount</dt><dd class="num">{money(-Number(f.discount))}</dd></div>}
        {Number(f.delivery_fee) > 0 && <div><dt>Delivery</dt><dd class="num">{money(Number(f.delivery_fee))}</dd></div>}
        {f.total != null && !(unpriced.length && unpriced.length === f.items?.length) && f.status !== 'cancelled' && <div><dt>{unpriced.length ? 'So far, without the open price' : paid ? 'Paid' : f.payment_method === 'pickup' ? 'To pay at the shop' : 'To pay in cash'}</dt><dd class="num">{money(Number(f.total))}</dd></div>}
        {f.model && <div><dt>Phone</dt><dd>{[f.model, f.storage].filter(Boolean).join(', ')}</dd></div>}
        {f.services && <div><dt>Repair</dt><dd>{f.services.map(repairName).join(', ')}</dd></div>}
        {f.kind === 'repair' && f.preferred_date && <div><dt>{f.status === 'booked' ? 'Day you asked for' : 'Your visit'}</dt><dd>{niceDate(f.preferred_date)}{f.preferred_time ? `, ${f.preferred_time.toLowerCase()}` : ''}</dd></div>}
        {f.quote != null ? <div><dt>Price</dt><dd class="num">{money(Number(f.quote))}</dd></div> : f.estimate != null && <div><dt>Estimate</dt><dd class="num">{money(Number(f.estimate))}</dd></div>}
        {f.wanted && <div><dt>You would like</dt><dd>{f.wanted}</dd></div>}
        {f.offer != null ? <div><dt>Our offer</dt><dd class="num">{money(Number(f.offer))}</dd></div> : f.estimate_high != null && Number(f.estimate_high) > 0 && <div><dt>Estimate</dt><dd class="num">{money(Number(f.estimate_low))} to {money(Number(f.estimate_high))}</dd></div>}
      </dl>
    </section>
  );
}

/** Nothing changes any more after these. */
const over = new Set(['delivered', 'collected', 'completed', 'cancelled', 'declined']);
const tidy = (ref: string) => ref.trim().toUpperCase().replace(/^(IW|RP|TI)[\s-]*/, '$1-');

export default function Track({ giftCard, whatsapp }: { giftCard: boolean; whatsapp: string | null }) {
  const [ref, setRef] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [refs, setRefs] = useState<Ref[]>([]);
  const [at, setAt] = useState('');
  const asked = useRef<{ number: string; phone: string } | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  // Before anybody can type: after the first picture it would take away their first letter. Without a reference in the link it is the newest one of this device.
  useLayoutEffect(() => {
    const mine = myRefs();
    setRefs(mine);
    setRef(new URLSearchParams(location.search).get('ref') ?? mine[0]?.number ?? '');
  }, []);
  useKept(form, 'track', ['phone'], [], { phone: myDetails()?.phone });

  const show = (result: Found) => { setFound(result); setAt(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })); };
  const find = (question: { number: string; phone: string }, move: boolean) => run(async () => {
    need({ number: question.number.length < 4 && 'Enter your reference, like IW-7K2MQX.', phone: plainDigits(question.phone).replace(/\D/g, '').length < 6 && 'Enter the phone number you gave us.' });
    setFound(null);
    const result = await send<Found>('track', question);
    show(result);
    asked.current = question;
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
  return (
    <div class="tr">
      <form method="post" onSubmit={look} ref={form} noValidate>
        <Field label="Reference" name="number" value={ref} onInput={(e) => setRef((e.target as HTMLInputElement).value)} placeholder="IW-7K2MQX" autocomplete="off" autocapitalize="characters" spellcheck={false} error={fields.number} required />
        <Field label="Phone number you gave us" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
        <button class="btn" disabled={busy}>{busy ? 'Looking' : 'Find it'}</button>
        {refs.length > 0 && (refs.length > 1 || refs[0].number !== tidy(ref)) && (
          <div class="tr-mine"><p>Sent from this device</p><ul>{refs.map((r) => <li key={r.number}><button class="btn small quiet num" type="button" aria-pressed={tidy(ref) === r.number} onClick={() => { setRef(r.number); form.current?.querySelector<HTMLInputElement>('[name=phone]')?.focus(); }}>{r.number}</button></li>)}</ul>
            <button class="link" type="button" onClick={() => { dropRefs(); setRefs([]); }}>Forget these</button></div>
        )}
        {message && <Note>{message} <a class="link" href="/contact">Lost your reference? Ask us</a></Note>}
      </form>
      <div aria-live="polite">{found && <Journey found={found} key={found.number + found.updated_at} />}</div>
      {found && (
        <div class="tr-next">
          {!over.has(found.status) && <p class="soft">Looked up at <span class="num">{at}</span>. This page looks again by itself while it is open.</p>}
          <p class="row">{chat ? <a class="btn line" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Ask about it</a> : <a class="btn line" href={`/contact?${new URLSearchParams({ ref: found.number })}`}>Ask about it</a>}
            {thing && <a class="btn quiet" href={`/shop?${new URLSearchParams({ q: thing })}`}>Buy it again</a>}</p>
        </div>
      )}
      {giftCard && found?.kind === 'order' && <CardLine number={found.number} />}
    </div>
  );
}
