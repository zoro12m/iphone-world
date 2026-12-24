import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { accessToken, type AuthConfig } from '~/client/auth';
import { addToBag, bagLines, clearBag, lineKey, onBag, setQty } from '~/client/bag';
import { myPhone } from '~/client/phone';
import { send, SendError, submissionKey } from '~/client/send';
import { icons } from '~/config/icons';
import { whatsappLink } from '~/config/shop';
import { modelOf } from '~/lib/fit';
import { money } from '~/lib/money';
import type { BagLine, Quote, Receipt, Zone } from '~/lib/types';
import Truck, { type TruckPhase } from './Truck';
import { Field, Ico, Note, useSubmit, values } from './ui';
import './checkout.css';

/** An accessory that can go straight into the bag. `fit` is "*" for every iPhone, or models between bars. */
export interface Extra extends BagLine { fit: string }
interface Props { zones: Zone[]; freeOver: number; auth: AuthConfig | null; whatsapp: string | null; site: string; extras: Extra[] }

const key = submissionKey('order');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const Thumb = ({ line }: { line: BagLine }) => (line.image ? <img class="thumb" src={line.image} alt="" /> : <span class="thumb" aria-hidden="true"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: icons.bag }} /></span>);

export default function Checkout({ zones, freeOver, auth, whatsapp, site, extras }: Props) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [ready, setReady] = useState(false);
  const [how, setHow] = useState<'cod' | 'pickup'>('cod');
  const [zone, setZone] = useState<number | null>(zones.length === 1 ? zones[0].id : null);
  const [code, setCode] = useState('');
  const [codeNote, setCodeNote] = useState<{ text: string; good: boolean } | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [bagNote, setBagNote] = useState<string | null>(null);
  const [phase, setPhase] = useState<TruckPhase>('ready');
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const { message, fields, form, run } = useSubmit();

  useEffect(() => {
    setLines(bagLines());
    setReady(true);
    return onBag(() => setLines(bagLines()));
  }, []);

  const items = useMemo(() => lines.map(({ slug, qty, storage, color }) => ({ slug, qty, storage, color })), [lines]);

  // Ask the server what the bag costs whenever it changes. The newest answer wins.
  const latest = useRef(0);
  const refresh = async (promo = code) => {
    if (!items.length) return setQuote(null);
    const id = ++latest.current;
    try {
      const q = await send<Quote>('quote', { items, payment_method: how, zone_id: zone, promo_code: promo });
      if (id !== latest.current) return;
      setQuote(q);
      const short = q.lines.find((l) => !l.available);
      const what = short && [short.name, short.storage, short.color].filter(Boolean).join(', ');
      setBagNote(short ? (short.left ? `We have only ${short.left} of ${what}. Take fewer to continue.` : `${what} is sold out. Remove it to continue.`) : null);
      // A refused code stays explained after the bag is priced again without it.
      setCodeNote((now) => (q.promo_code ? { text: `${q.promo_code} applied.`, good: true } : now?.good ? null : now));
    } catch (e) {
      if (id !== latest.current) return;
      const err = e as SendError;
      if (err.code?.startsWith('promo')) {
        setCodeNote({ text: err.message, good: false });
        setCode('');
        if (promo) void refresh('');
      } else {
        setQuote(null);
        setBagNote(err.code === 'not_configured' || err.code === 'offline' ? null : err.message);
      }
    }
  };
  useEffect(() => {
    if (!ready || receipt) return;
    const t = setTimeout(() => void refresh(), 220);
    return () => clearTimeout(t);
  }, [items, how, zone, code, ready]);

  const local = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const fee = how === 'pickup' ? 0 : Number(zones.find((z) => z.id === zone)?.fee ?? 0);
  const total = quote ? Number(quote.total) : local + fee;
  // What still counts towards free delivery. The database decides; this only explains it.
  const toFree = freeOver > 0 && how === 'cod' && quote ? Math.max(0, freeOver - (Number(quote.subtotal) - Number(quote.discount))) : null;
  // Without delivery areas the price of delivery is not known yet. It must never look free.
  const feeUnknown = how === 'cod' && !zones.length && toFree !== 0;

  // Three things that fit the phone in the bag, or the iPhone they told us about. Made for it first.
  const model = lines.map((l) => modelOf(l.name)).find(Boolean) ?? (ready ? myPhone() : '');
  const made = (x: Extra) => x.fit.includes(`|${model.toLowerCase()}|`);
  const goes = model ? extras.filter((x) => (x.fit === '*' || made(x)) && !lines.some((l) => l.slug === x.slug)).sort((a, b) => Number(made(b)) - Number(made(a))).slice(0, 3) : [];

  // The whole bag as a message, for people who would rather order by chat. Staff see the same prices.
  const where = how === 'pickup' ? 'I will pick it up.' : zone ? `Deliver to: ${zones.find((z) => z.id === zone)!.name_en}` : 'Please deliver it.';
  const chat = whatsappLink({ whatsapp }, [
    'Hello iPhone World, I would like to order:',
    ...lines.map((l) => `${l.qty} x ${[l.name, l.storage, l.color].filter(Boolean).join(', ')}${l.priceOnRequest ? '' : `, ${money(l.price * l.qty)}`}\n${site}/shop/${l.slug}`),
    where,
  ].join('\n'));

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      // Show everything that is missing at once. The server checks all of it again.
      const missing: Record<string, string> = {};
      if (how === 'cod') {
        if (zones.length && !zone) missing.zone_id = 'Choose a delivery area.';
        if ((v.city ?? '').trim().length < 2) missing.city = 'Enter your town or city.';
        if ((v.address ?? '').trim().length < 5) missing.address = 'Enter the street and building.';
      }
      if (v.name.trim().length < 2) missing.name = 'Enter your name.';
      if (v.phone.replace(/\D/g, '').length < 7) missing.phone = 'Enter a phone number we can call.';
      const first = Object.values(missing)[0];
      if (first) throw new SendError(first, 'check_fields', missing);
      setPhase('loading');
      try {
        const work = accessToken(auth).then((token) =>
          send<Receipt>('orders', {
            key: key.get(), name: v.name, phone: v.phone, email: v.email ?? '', payment_method: how, zone_id: how === 'cod' ? zone : null,
            city: v.city ?? '', address: v.address ?? '', notes: v.notes ?? '', promo_code: code, items,
          }, token),
        );
        // The truck needs a second to get its wheels on. The order is already on its way meanwhile.
        const [result] = await Promise.all([work, wait(1000)]);
        key.done();
        setReceipt(result);
        setPhase('leaving');
      } catch (error) {
        setPhase('ready');
        // Nothing was ordered, so the next try is a new order with the corrected details.
        if (error instanceof SendError && !['offline', 'server_error', 'unreachable'].includes(error.code)) key.done();
        // Someone was quicker. Ask again, so the bag says how many are left.
        if (error instanceof SendError && error.code === 'out_of_stock') void refresh();
        throw error;
      }
    });
  };

  const gone = () => {
    setPhase('gone');
    clearBag();
  };
  // Before the confirmation is drawn: start at its top, and move focus there because the button is gone.
  useLayoutEffect(() => {
    if (phase !== 'gone') return;
    scrollTo({ top: 0, behavior: 'instant' });
    thanks.current?.focus({ preventScroll: true });
  }, [phase]);

  if (!ready) return <div class="co" aria-busy="true"><h1>Your bag</h1></div>;
  if (!lines.length && phase !== 'gone') {
    return (
      <div class="co empty">
        <h1>Your bag is empty</h1>
        <p class="soft">Find a phone, a case or a charger, and it will wait for you here.</p>
        <a class="btn" href="/shop">Go to the shop</a>
      </div>
    );
  }

  if (phase === 'gone' && receipt) {
    return (
      <div class="co done">
        <div><Truck phase="gone" label="" price="" number={receipt.number} eta={receipt.eta ?? undefined} onGone={() => {}} /></div>
        <h1 ref={thanks} tabIndex={-1}>We have your order</h1>
        <p>Keep the reference <strong class="num">{receipt.number}</strong>. We will call you to confirm{receipt.payment_method === 'pickup' ? ' when it is ready to collect' : ' before we deliver'}. You pay <strong class="num">{money(Number(receipt.total))}</strong>{receipt.payment_method === 'pickup' ? ' at the shop' : ' in cash when it arrives'}{feeUnknown ? ', plus delivery. We tell you that price when we call' : ''}{receipt.has_price_on_request ? ', plus the items we still have to price with you' : ''}.</p>
        <div class="co-actions"><a class="btn" href={`/track?ref=${receipt.number}`}>Track this order</a><a class="btn quiet" href="/shop">Keep shopping</a></div>
      </div>
    );
  }

  const busy = phase !== 'ready';
  return (
    <form method="post" class="co" onSubmit={submit} ref={form} noValidate>
      <div class="co-main" inert={busy}>
        <h1>Your bag</h1>
        <ul class="lines">
          {lines.map((l, i) => {
            const k = lineKey(l);
            const q = quote?.lines[i]?.slug === l.slug ? quote.lines[i] : null;
            const unit = q ? Number(q.unit_price) : l.price;
            return (
              <li key={k}>
                <Thumb line={l} />
                <div><a href={`/shop/${l.slug}`}>{l.name}</a><span class="soft">{[l.storage, l.color].filter(Boolean).join(', ')}</span></div>
                <div class="qty">
                  <button type="button" aria-label={l.qty === 1 ? `Remove ${l.name}` : `One less ${l.name}`} onClick={() => setQty(k, l.qty - 1)}>
                    <svg viewBox="0 0 24 24"><path d={l.qty === 1 ? 'M7 7l10 10M17 7 7 17' : 'M6 12h12'} /></svg>
                  </button>
                  <span class="num" aria-live="polite"><span class="sr">Quantity </span>{l.qty}</span>
                  <button type="button" aria-label={`One more ${l.name}`} disabled={l.qty >= Math.min(10, q?.left ?? 10)} onClick={() => setQty(k, l.qty + 1)}><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12" /></svg></button>
                </div>
                <strong class="num">{l.priceOnRequest ? 'Ask' : money(unit * l.qty)}</strong>
              </li>
            );
          })}
        </ul>
        {bagNote && <Note>{bagNote}</Note>}
        {goes.length > 0 && (
          <section class="co-goes">
            <h2>Goes with your {model}</h2>
            <ul>{goes.map(({ fit: _fit, ...x }) => <li key={x.slug}><Thumb line={x} /><span><b>{x.name}</b><span class="num">{money(x.price)}</span></span><button class="btn small quiet" type="button" aria-label={`Add ${x.name}`} onClick={() => addToBag(x)}>Add</button></li>)}</ul>
          </section>
        )}

        <h2>How do you want it?</h2>
        <div class="choices half">
          <label class="choice"><input type="radio" name="how" checked={how === 'cod'} onChange={() => setHow('cod')} /><span>Deliver it<small>Pay cash at your door</small></span></label>
          <label class="choice"><input type="radio" name="how" checked={how === 'pickup'} onChange={() => setHow('pickup')} /><span>I will pick it up<small>Pay at the shop</small></span></label>
        </div>
        {how === 'cod' && (
          <div class="co-fields">
            {zones.length > 0 && (
              <fieldset class="full">
                <legend class="label">Delivery area</legend>
                <div class="choices">
                  {zones.map((z) => <label class="choice" key={z.id}><input type="radio" name="zone" checked={zone === z.id} aria-invalid={fields.zone_id ? 'true' : undefined} onChange={() => setZone(z.id)} /><span>{z.name_en}<small>{Number(z.fee) ? money(Number(z.fee)) : 'Free'}, {z.eta_en.toLowerCase()}</small></span></label>)}
                </div>
                {fields.zone_id && <p class="error">{fields.zone_id}</p>}
              </fieldset>
            )}
            <Field label="Town or city" name="city" autocomplete="address-level2" error={fields.city} required />
            <Field label="Street, building and floor" name="address" autocomplete="street-address" error={fields.address} required />
          </div>
        )}

        <h2>Who is it for?</h2>
        <div class="co-fields">
          <Field label="Full name" name="name" autocomplete="name" error={fields.name} required />
          <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} hint="We call this number to confirm." required />
          <Field label="Email (optional)" name="email" type="email" autocomplete="email" error={fields.email} />
          <Field label="Note for us (optional)" name="notes" error={fields.notes} />
        </div>
      </div>

      <aside class="co-sum">
        <h2>Total</h2>
        <dl>
          <div><dt>Items</dt><dd class="num">{money(quote ? Number(quote.subtotal) : local)}</dd></div>
          {quote && Number(quote.discount) > 0 && <div><dt>Discount</dt><dd class="num">{money(-Number(quote.discount))}</dd></div>}
          <div><dt>{how === 'pickup' ? 'Pick up' : 'Delivery'}</dt><dd class="num">{feeUnknown ? 'We tell you by phone' : toFree === 0 ? 'Free' : how === 'cod' && !zone ? 'Choose an area' : money(quote ? Number(quote.delivery_fee) : fee)}</dd></div>
          <div class="sum"><dt>{feeUnknown ? 'Before delivery' : 'You pay in cash'}</dt><dd class="num">{money(total)}</dd></div>
        </dl>
        {toFree !== null && toFree > 0 && <p class="soft">Add {money(toFree)} more and delivery is free.</p>}
        <Promo onApply={(c) => (c === code ? void refresh(c) : setCode(c))} note={codeNote} />
        {message && phase === 'ready' && <Note>{message}</Note>}
        <Truck phase={phase} label="Place order" price={money(total)} disabled={Boolean(bagNote)} number={receipt?.number} eta={receipt?.eta ?? undefined} onGone={gone} />
        {chat && <a class="btn line wide" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Order on WhatsApp instead</a>}
        <p class="soft">No account and no card needed. You pay when you get it.</p>
      </aside>
    </form>
  );
}

function Promo({ onApply, note }: { onApply(code: string): void; note: { text: string; good: boolean } | null }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  if (!open) return <button class="link" type="button" onClick={() => setOpen(true)}>I have a promo code</button>;
  const apply = () => onApply(input.current!.value.trim());
  return (
    <div class="promo">
      <label class="field"><span>Promo code</span><input ref={input} autocapitalize="characters" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }} /></label>
      <button class="btn small quiet" type="button" onClick={apply}>Apply</button>
      {note && <p class={note.good ? 'ok' : 'error'} role="status">{note.text}</p>}
    </div>
  );
}
