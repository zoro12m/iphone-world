import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { accessToken, type AuthConfig } from '~/client/auth';
import { addToBag, bagLines, clearBag, heed, lineKey, mostOf, onBag, setQty } from '~/client/bag';
import { canInstall, install } from '~/client/install';
import { dropCode, keepArea, keepDetails, keepRef, linkedCode, myArea, myDetails } from '~/client/mine';
import { myPhone } from '~/client/phone';
import { linkCard } from '~/client/card';
import { countOnce } from '~/client/count';
import { send, SendError, submissionKey } from '~/client/send';
import { icons } from '~/config/icons';
import { whatsappLink, type Shop } from '~/config/shop';
import { bagFrom, bagLink } from '~/lib/bag-link';
import { choiceQuery } from '~/lib/choice';
import { dueText } from '~/lib/due';
import { modelOf } from '~/lib/fit';
import { openFrom, type OpenFacts } from '~/lib/hours';
import { money } from '~/lib/money';
import { mapLink } from '~/lib/spot';
import { small } from '~/lib/photo-size';
import { bagTerms } from '~/lib/terms';
import type { BagLine, Quote, Receipt, Zone } from '~/lib/types';
import { CardLine } from './GiftCard';
import Truck, { type TruckPhase } from './Truck';
import { phoneProblem } from '~/lib/phone';
import { Field, Ico, need, niceDate, Note, PhoneField, useKept, useSubmit, values, who } from './ui';
import './checkout.css';

/** An accessory that can go straight into the bag. `fit` is "*" for every iPhone, models between bars, or "?" when nobody has checked. */
export interface Extra extends BagLine { fit: string }
interface Props { zones: Zone[]; freeOver: number; auth: AuthConfig | null; shop: Pick<Shop, 'whatsapp' | 'address' | 'hours' | 'mapUrl' | 'terms' | 'pay'>; site: string; extras: Extra[]; giftCard: boolean; /** The opening hours and days off, when the shop typed them: `openFacts`. */ open: string | null }

const key = submissionKey('order');
/** What only some orders need. It lies behind one line, so the form stays as short as it was. */
const MORE = ['second_phone', 'best_time', 'change_for', 'for_name', 'for_phone'];
type How = 'cash' | 'whish' | 'omt';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const nameOf = (l: { name: string; storage: string | null; color: string | null }) => [l.name, l.storage, l.color].filter(Boolean).join(', ');
/** The answer about this line of the bag. */
const isThis = (x: Quote['lines'][number], l: BagLine) => x.slug === l.slug && (x.storage ?? '') === (l.storage ?? '') && (x.color ?? '') === (l.color ?? '');
const linkOf = (l: BagLine) => { const q = choiceQuery({ storage: l.storage ?? '', color: l.color ?? '' }); return `/shop/${l.slug}${q && `?${q}`}`; };

const Thumb = ({ line }: { line: BagLine }) => (line.image ? <img class="thumb" src={small(line.image)} alt="" width="96" height="96" loading="lazy" decoding="async" /> : <span class="thumb" aria-hidden="true"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: icons.bag }} /></span>);

/** One tap too many, and one tap back. */
const Back = ({ line, onBack }: { line: BagLine; onBack(): void }) => (
  <p class="notice co-back" role="status"><span>{nameOf(line)} is out of your bag.</span> <button class="btn small quiet" type="button" onClick={() => { addToBag({ ...line, qty: 1 }, { once: true }); onBack(); }}>Put it back</button></p>
);

/** Things that fit the iPhone in the bag, or the one they told us about. */
const Goes = ({ model, items }: { model: string; items: Extra[] }) => (
  <section class="co-goes">
    <h2>Goes with your {model}</h2>
    <ul>{items.map(({ fit: _fit, ...x }) => <li key={x.slug}><Thumb line={x} /><span><b>{x.name}</b><span class="num">{money(x.price)}</span></span><button class="btn small quiet" type="button" aria-label={`Add ${x.name}`} onClick={() => addToBag(x)}>Add</button></li>)}</ul>
  </section>
);

export default function Checkout({ zones, freeOver, auth, shop, site, extras, giftCard, open: times }: Props) {
  const facts = useMemo(() => (times ? JSON.parse(times) as OpenFacts : null), [times]);
  const [lines, setLines] = useState<BagLine[]>([]);
  const [ready, setReady] = useState(false);
  const [how, setHow] = useState<'cod' | 'pickup'>('cod');
  const [payHow, setPayHow] = useState<How>('cash');
  const [more, setMore] = useState(false);
  /** What somebody wrote next to an item, by its line in the bag. */
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [zone, setZone] = useState<number | null>(zones.length === 1 ? zones[0].id : null);
  const [code, setCode] = useState('');
  const [codeNote, setCodeNote] = useState<string | null>(null);
  /** The last answer about the prices, and the question it belongs to. */
  const [quote, setQuote] = useState<{ q: Quote; to: string } | null>(null);
  const [failed, setFailed] = useState<SendError | null>(null);
  const [asking, setAsking] = useState(false);
  const [bagNote, setBagNote] = useState<string | null>(null);
  /** What the shop had to take out of the bag again, because there are fewer. */
  const [fewer, setFewer] = useState<string | null>(null);
  const [phase, setPhase] = useState<TruckPhase>('ready');
  const [receipt, setReceipt] = useState<{ order: Receipt; priced: boolean; what: string[] } | null>(null);
  /** What was just taken out, for as long as somebody may want it back. */
  const [taken, setTaken] = useState<BagLine | null>(null);
  const [remember, setRemember] = useState(false);
  /** Where they are, for the driver, when they tapped for it. It goes along with this order and is kept nowhere else. */
  const [spot, setSpot] = useState('');
  /** The order could not go out because there is no connection. It goes as soon as there is one, unless they say no. */
  const [waits, setWaits] = useState(false);
  /** The same, known at once: whoever says no while the question is on its way is heard before the answer comes. */
  const waiting = useRef(false);
  const holdIt = (on: boolean) => { waiting.current = on; setWaits(on); };
  /** The order is placed. The bag is empty from then on, and only the picture of it stays until the truck has left. */
  const ordered = useRef(false);
  const thanks = useRef<HTMLHeadingElement>(null);
  const { message, fields, form, run } = useSubmit();

  useLayoutEffect(() => {
    setLines(bagLines());
    setReady(true);
    setRemember(Boolean(myDetails()));
    const area = zones.find((z) => z.id === myArea());
    if (area) setZone(area.id);
    // A code that came with a link is tried by itself. Whether it counts is said by the database, like with one that was typed.
    if (linkedCode()) setCode(linkedCode());
    if (bagLines().length) countOnce('bag');
    return onBag(() => { if (!ordered.current) setLines(bagLines()); });
  }, []);

  const cleared = useKept(form, 'order', ['name', 'phone', 'city', 'address', 'notes', ...MORE], [ready, how, payHow, lines.length > 0], { ...myDetails() });
  // Something typed there before shows again, and so does a mistake in it.
  useEffect(() => { if (MORE.some((n) => fields[n] || (form.current?.elements.namedItem(n) as HTMLInputElement | null)?.value)) setMore(true); }, [ready, lines.length > 0, fields]);
  const ways = ([['cash', 'Cash', how === 'cod' ? 'At your door' : 'At the shop'], ...(shop.pay.whish ? [['whish', 'Whish', 'You send it first']] : []), ...(shop.pay.omt ? [['omt', 'OMT', 'You send it first']] : [])] as [How, string, string][]);

  const items = useMemo(() => lines.map(({ slug, qty, storage, color }) => ({ slug, qty, storage, color })), [lines]);
  const question = { items, payment_method: how, zone_id: how === 'cod' ? zone : null, promo_code: code };
  const signature = JSON.stringify(question);

  // Ask the server what the bag costs whenever it changes. The newest answer wins.
  const latest = useRef(0);
  /** What stands on the page, and when an answer last made it more. Somebody whose finger is already on its way has not read the new number. */
  const seen = useRef({ total: 0, for: '' }), rose = useRef(0);
  const refresh = async (promo = code): Promise<Quote | SendError | null> => {
    if (!items.length) { setQuote(null); return null; }
    const id = ++latest.current;
    setAsking(true);
    try {
      const asked = { ...question, promo_code: promo };
      const q = await send<Quote>('quote', asked);
      if (id !== latest.current) return q;
      const to = JSON.stringify(asked);
      if (seen.current.for === to && Number(q.total) > seen.current.total) rose.current = Date.now();
      setQuote({ q, to });
      setFailed(null);
      const gone = q.lines.find((l) => !l.available && !l.left);
      setBagNote(gone ? `${nameOf(gone)} is sold out. Remove it to continue.` : null);
      // Never more in the bag than there are. It is put right by itself, and says so.
      const less = heed((l) => q.lines.find((x) => isThis(x, l))?.left);
      if (less.length) setFewer(less.map((l) => `We have only ${l.qty} of ${nameOf(l)}, so that is what is in your bag now.`).join(' '));
      return q;
    } catch (e) {
      const err = e as SendError;
      if (id !== latest.current) return err;
      if (err.code?.startsWith('promo')) {
        // A refused code stays explained after the bag is priced again without it.
        setCodeNote(err.message);
        setCode('');
        dropCode();
        return promo ? refresh('') : err;
      }
      setFailed(err);
      const gone = err.code === 'product_gone' && lines.find((l) => l.slug === err.about);
      const unanswered = ['not_configured', 'offline', 'server_error', 'unreachable', 'slow_down'].includes(err.code);
      setBagNote(gone ? `${gone.name} is no longer sold. Remove it to continue.` : unanswered ? null : err.message);
      return err;
    } finally {
      if (id === latest.current) setAsking(false);
    }
  };
  useEffect(() => {
    if (!ready || receipt) return;
    const t = setTimeout(() => void refresh(), 220);
    return () => clearTimeout(t);
  }, [signature, ready]);
  useEffect(() => {
    // Back online: the prices are checked again without anybody asking.
    if (!failed) return;
    const again = () => void refresh();
    addEventListener('online', again);
    return () => removeEventListener('online', again);
  }, [failed, signature]);

  // Whoever changes something meanwhile taps again themselves.
  useEffect(() => holdIt(false), [signature]);
  useEffect(() => {
    if (!waits) return;
    let tries = 0;
    // A phone often believes it is online when it is not, so a quiet question goes ahead of the order.
    const again = async () => {
      if (!waiting.current) return;
      if (++tries > 40) return holdIt(false);
      const q = await refresh();
      if (waiting.current && q && !(q instanceof SendError)) form.current?.requestSubmit();
    };
    addEventListener('online', again);
    const t = setInterval(() => { if (navigator.onLine) void again(); }, 15_000);
    return () => { removeEventListener('online', again); clearInterval(t); };
  }, [waits]);

  /** The checked answer for exactly what is on the screen, or nothing while a new one is on its way. */
  const now = quote?.to === signature ? quote.q : null;
  const answerFor = (l: BagLine) => quote?.q.lines.find((x) => isThis(x, l)) ?? null;
  const unitOf = (l: BagLine) => Number(answerFor(l)?.unit_price ?? l.price);
  const isAsked = (l: BagLine) => answerFor(l)?.price_on_request ?? l.priceOnRequest;
  const asked = lines.filter(isAsked);
  const allAsked = asked.length === lines.length;

  const local = lines.reduce((n, l) => n + (isAsked(l) ? 0 : unitOf(l) * l.qty), 0);
  const subtotal = now ? Number(now.subtotal) : local;
  const discount = now ? Number(now.discount) : code && quote?.q.promo_code ? Number(quote.q.discount) : 0;
  // What still counts towards free delivery. The database decides; this only explains it.
  const toFree = freeOver > 0 && how === 'cod' ? Math.max(0, freeOver - (subtotal - discount)) : null;
  const localFee = how === 'pickup' || toFree === 0 ? 0 : Number(zones.find((z) => z.id === zone)?.fee ?? 0);
  const fee = now ? Number(now.delivery_fee) : localFee;
  const total = now ? Number(now.total) : subtotal - discount + fee;
  useLayoutEffect(() => { seen.current = { total, for: signature }; }, [total, signature]);
  // Without delivery areas the price of delivery is not known yet. It must never look free.
  const feeUnknown = how === 'cod' && !zones.length && toFree !== 0;
  const chooseArea = how === 'cod' && zones.length > 0 && !zone && toFree !== 0;
  /** Nobody has confirmed these numbers. */
  const estimate = !now && !asking;
  const lostFree = now?.lost_free_delivery ?? false;

  // Three things that fit the phone in the bag, or the iPhone they told us about. Made for it first.
  const model = lines.map((l) => modelOf(l.name)).find(Boolean) ?? (ready ? myPhone() : '');
  const made = (x: Extra) => x.fit.includes(`|${model.toLowerCase()}|`);
  const goes = model ? extras.filter((x) => (x.fit === '*' || made(x)) && !lines.some((l) => l.slug === x.slug)).sort((a, b) => Number(made(b)) - Number(made(a))).slice(0, 3) : [];

  // The whole bag as a question, for people who would rather talk first. It says what is known, and that it reserves nothing.
  const to = zones.find((z) => z.id === zone), area = to?.name_en;
  // Only for what lies in the shop at a price that is known: anything else waits for our call first.
  const due = ready && to && facts && !asked.length && !lines.some((l) => answerFor(l)?.preorder) ? dueText(to.eta_en, facts) : null;
  const chat = whatsappLink(shop, [
    'Hello iPhone World, can I get this?',
    ...lines.map((l) => `${l.qty} x ${nameOf(l)}, ${isAsked(l) ? 'price?' : money(unitOf(l) * l.qty)}\n${site}${linkOf(l)}`),
    ...(discount > 0 ? [`Code ${code.toUpperCase()}: ${money(-discount)}`] : []),
    how === 'pickup' ? 'I will pick it up.' : `Delivery${area ? ` to ${area}` : ''}: ${feeUnknown || chooseArea ? 'please tell me the price' : fee ? money(fee) : 'free'}`,
    ...(allAsked ? [] : [`${asked.length ? 'Total without the open price' : feeUnknown || chooseArea ? 'Total before delivery' : 'Total'}: ${money(total)}${estimate ? ', please confirm' : ''}`]),
    'This is a question, not an order yet.',
  ].join('\n'));
  const terms = bagTerms(shop, lines.map((l) => answerFor(l)?.condition ?? 'new'));

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    holdIt(false);
    const place = async () => {
      const deliver = how === 'cod';
      need({
        zone_id: deliver && zones.length > 0 && !zone && 'Choose a delivery area.', city: deliver && (v.city ?? '').trim().length < 2 && 'Enter your town or city.',
        address: deliver && (v.address ?? '').trim().length < 5 && 'Enter the street and building.', ...who(v),
        second_phone: Boolean(v.second_phone?.trim()) && phoneProblem(v.second_phone), for_phone: Boolean(v.for_phone?.trim()) && phoneProblem(v.for_phone),
      });
      // Never an order at a price nobody has checked, or at another one than they see on this page.
      const checked = now ?? (await refresh());
      if (checked instanceof SendError || !checked) {
        throw checked && !['offline', 'server_error', 'unreachable'].includes(checked.code) ? checked : new SendError('We could not check the prices just now, so nothing was ordered. Try again in a moment.', checked?.code ?? 'offline');
      }
      if (checked.lines.some((l) => !l.available)) throw new SendError('There were not enough of something in your bag. Look at it again, then place the order.', 'out_of_stock');
      const sudden = Date.now() - rose.current < 1000;
      if (Number(checked.total) !== total || sudden) throw new SendError(`The total is now ${money(Number(checked.total))}. Look at your bag, then place the order again.`, 'price_changed');
      setPhase('loading');
      try {
        const work = accessToken(auth).then((token) =>
          send<Receipt>('orders', {
            key: key.get(), name: v.name, phone: v.phone, email: '', payment_method: how, zone_id: how === 'cod' ? zone : null,
            city: v.city ?? '', address: v.address ?? '', notes: [v.notes, how === 'cod' && spot && mapLink(spot)].filter(Boolean).join('\n'), promo_code: code, expected_total: Number(checked.total),
            items: lines.map((l, i) => ({ ...items[i], note: notes[lineKey(l)] ?? '' })), pay_how: payHow, offers: v.offers === 'on', ...Object.fromEntries(MORE.map((n) => [n, v[n] ?? ''])),
          }, token),
        );
        // The truck needs a second to get its wheels on. The order is already on its way meanwhile.
        const [result] = await Promise.all([work, wait(1000)]);
        key.done();
        // Right away, not after the truck: whoever leaves the page now must not find a full bag and order twice.
        ordered.current = true;
        clearBag();
        cleared();
        dropCode();
        keepRef(result.number);
        // The next page then shows this order without asking for the number again. In this tab only.
        try { sessionStorage.setItem('iw-form-track', JSON.stringify({ phone: v.phone })); } catch { /* They type it. */ }
        const known = myDetails();
        keepDetails(remember ? { name: v.name, phone: v.phone, city: v.city ?? known?.city ?? '', address: v.address ?? known?.address ?? '' } : null);
        // From now on this browser knows the card of this number. The order stands without it, so nobody waits for it.
        if (giftCard) void linkCard(result.number, v.phone).catch(() => {});
        setReceipt({ order: result, priced: Number(checked.subtotal) > 0, what: lines.map((l) => `${l.qty} x ${nameOf(l)}`) });
        setPhase('leaving');
      } catch (error) {
        setPhase('ready');
        // Nothing was ordered, so the next try is a new order with the corrected details.
        const answered = error instanceof SendError && !['offline', 'server_error', 'unreachable'].includes(error.code);
        if (answered) key.done();
        // A code can be for a first order only, and that is known by the phone number. Then it is taken off, and the total is asked again.
        if (error instanceof SendError && error.code.startsWith('promo')) { setCodeNote(error.message); setCode(''); dropCode(); void refresh(''); }
        // Someone was quicker, or a price changed. Ask again, so the bag shows how it is now.
        if (error instanceof SendError && ['out_of_stock', 'price_changed', 'product_gone'].includes(error.code)) void refresh();
        // The order may have arrived and only the answer got lost. The key makes sure it stays one order.
        if (!answered && error instanceof SendError) throw new SendError(`${error.message} Placing it again never makes a second order.`, error.code);
        throw error;
      }
    };
    void run(() => place().catch((error) => { holdIt(error instanceof SendError && error.code === 'offline'); throw error; }));
  };

  const gone = () => setPhase('gone');
  // Before the confirmation is drawn: start at its top, and move focus there because the button is gone.
  useLayoutEffect(() => {
    if (phase !== 'gone') return;
    scrollTo({ top: 0, behavior: 'instant' });
    thanks.current?.focus({ preventScroll: true });
  }, [phase]);

  if (!ready) return <div class="co" aria-busy="true"><header class="top"><p class="eyebrow">Checkout</p><h1>Your bag</h1></header></div>;
  if (!lines.length && phase !== 'gone') {
    return (
      <div class="co empty">
        <h1>Your bag is empty</h1>
        {taken && <Back line={taken} onBack={() => setTaken(null)} />}
        <SentBag own={false} />
        <p class="soft">Find a phone, a case or a charger, and it will wait for you here.</p>
        <a class="btn" href={model ? `/shop?${new URLSearchParams({ fits: model })}` : '/shop'}>{model ? `See what fits your ${model}` : 'Go to the shop'}</a>
        {goes.length > 0 && <Goes model={model} items={goes} />}
      </div>
    );
  }

  if (phase === 'gone' && receipt) {
    const { order: o, priced, what } = receipt;
    const pickup = o.payment_method === 'pickup';
    const open = o.has_price_on_request, shut = facts && openFrom(facts).next;
    const follow = `/track?ref=${o.number}${o.link_key ? `&key=${o.link_key}` : ''}`;
    const keepIt = `https://wa.me/?text=${encodeURIComponent(['My order at iPhone World', `Reference: ${o.number}`, ...what, ...(!open || priced ? [`${open ? 'So far' : 'Total'}: ${money(Number(o.total))}${feeUnknown ? ', plus delivery' : ''}`] : []), `${site}${follow}`].join('\n'))}`;
    const sum = <strong class="num">{money(Number(o.total))}</strong>, sends = o.pay_how === 'whish' || o.pay_how === 'omt';
    return (
      <div class="co done">
        <div><Truck phase="gone" label="" price="" number={o.number} eta={o.eta ?? undefined} onGone={() => {}} /></div>
        <h1 ref={thanks} tabIndex={-1}>We have your order</h1>
        <p>Keep the reference <strong class="num">{o.number}</strong>. {open ? 'We call you first with the price that is still open. Nothing is final until you say yes.' : `${shut ? `The shop is closed now. We call you ${shut}` : 'We will call you'} to confirm${pickup ? ' when it is ready to collect' : ' before we deliver'}.`}</p>
        {sends ? <SendMoney how={o.pay_how!} pay={shop.pay} amount={open || feeUnknown ? null : Number(o.total)} number={o.number} /> : (!open || priced) && <p>{open ? 'Everything else comes to ' : 'You pay '}{sum}{pickup ? ' at the shop' : ' in cash when it arrives'}{feeUnknown ? ', plus delivery. We tell you that price when we call' : ''}.</p>}
        <ul class="co-got" aria-label="What you ordered">{what.map((w) => <li key={w}>{w}</li>)}</ul>
        {pickup && <Pickup shop={shop} />}
        <div class="co-actions"><a class="btn" href={follow}>Track this order</a><a class="btn line" href={keepIt} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Send it to yourself</a><a class="btn quiet" href="/shop">Keep shopping</a>{canInstall() && <Install />}</div>
        {giftCard && <CardLine number={o.number} />}
      </div>
    );
  }

  const busy = phase !== 'ready';
  return (
    <form method="post" class="co" onSubmit={submit} onInput={() => { countOnce('start'); holdIt(false); }} ref={form} noValidate>
      <header class="top"><p class="eyebrow">Checkout</p><h1>Your bag</h1></header>
      <div class="co-main" inert={busy}>
        <SentBag own />
        <section aria-labelledby="co-what"><h2 id="co-what" class="sr">What is in it</h2>
        <ul class="lines">
          {lines.map((l) => {
            const k = lineKey(l);
            const q = answerFor(l);
            const unit = unitOf(l);
            const open = isAsked(l);
            const moved = q && !open && !l.priceOnRequest && l.price > 0 && unit !== l.price;
            return (
              <li key={k}>
                <Thumb line={l} />
                <div><a href={linkOf(l)}>{l.name}</a><span class="soft">{[l.storage, l.color].filter(Boolean).join(', ')}</span>
                  {moved && <span class="moved">Now {money(unit)}. It was {money(l.price)} when you added it.</span>}
                  {q?.preorder && <span class="soft">Pre-order{q.arrives ? `, expected ${q.arrives}` : ''}</span>}
                  <LineNote name={l.name} note={notes[k]} onNote={(text) => setNotes((all) => ({ ...all, [k]: text }))} /></div>
                <div class="qty">
                  <button type="button" aria-label={l.qty === 1 ? `Remove ${l.name}` : `One less ${l.name}`} onClick={() => { setFewer(null); setTaken(l.qty === 1 ? l : null); setQty(k, l.qty - 1); }}>
                    <svg viewBox="0 0 24 24"><path d={l.qty === 1 ? 'M7 7l10 10M17 7 7 17' : 'M6 12h12'} /></svg>
                  </button>
                  <span class="num" aria-live="polite"><span class="sr">Quantity </span>{l.qty}</span>
                  <button type="button" aria-label={`One more ${l.name}`} disabled={l.qty >= mostOf(l)} onClick={() => { setFewer(null); setQty(k, l.qty + 1); }}><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12" /></svg></button>
                </div>
                <strong class="num">{open ? 'We tell you' : money(unit * l.qty)}</strong>
              </li>
            );
          })}
        </ul>
        {taken && <Back line={taken} onBack={() => setTaken(null)} />}
        {bagNote && <Note>{bagNote}</Note>}
        {fewer && <p class="notice" role="status">{fewer}</p>}
        <ShareBag link={() => bagLink(site, lines)} />
        {goes.length > 0 && <Goes model={model} items={goes} />}
        </section>

        <section aria-labelledby="co-how"><h2 id="co-how">How do you want it?</h2>
        <div class="choices half">
          <label class="choice"><input type="radio" name="how" checked={how === 'cod'} onChange={() => setHow('cod')} /><span>Deliver it<small>Pay cash at your door</small></span></label>
          <label class="choice"><input type="radio" name="how" checked={how === 'pickup'} onChange={() => setHow('pickup')} /><span>I will pick it up<small>Pay at the shop</small></span></label>
        </div>
        {how === 'pickup' && <Pickup shop={shop} />}
        {how === 'cod' && (
          <div class="co-fields">
            {zones.length > 0 && (
              <fieldset class="full">
                <legend class="label">Delivery area</legend>
                <div class="choices">
                  {zones.map((z) => <label class="choice" key={z.id}><input type="radio" name="zone" checked={zone === z.id} aria-invalid={fields.zone_id ? 'true' : undefined} onChange={() => { setZone(z.id); keepArea(z.id); }} /><span>{z.name_en}<small>{Number(z.fee) ? money(Number(z.fee)) : 'Free'}, {z.eta_en.toLowerCase()}</small></span></label>)}
                </div>
                {due && <p class="hint">Expected {due}</p>}
                {fields.zone_id && <p class="error">{fields.zone_id}</p>}
              </fieldset>
            )}
            <Field label="Town or city" name="city" autocomplete="address-level2" error={fields.city} required />
            <Field label="Street, building and floor" name="address" autocomplete="street-address" error={fields.address} hint="Name a place nearby too, so we find you quickly." required />
            <Here at={spot} onAt={setSpot} />
          </div>
        )}
        {ways.length > 1 && <fieldset class="co-pay">
          <legend class="label">How do you pay?</legend>
          <div class="choices">{ways.map(([way, name, when]) => <label class="choice" key={way}><input type="radio" name="pay" checked={payHow === way} onChange={() => setPayHow(way)} /><span>{name}<small>{when}</small></span></label>)}</div>
          {payHow !== 'cash' && <p class="hint">You see where to send it when the order is placed. We prepare it once the money is here.</p>}
        </fieldset>}
        </section>

        <section aria-labelledby="co-who"><h2 id="co-who">Who is it for?</h2>
        <div class="co-fields">
          <Field label="Full name" name="name" autocomplete="name" error={fields.name} required />
          <PhoneField error={fields.phone} hint="We call this number to confirm." />
          <Field label="Note for us (optional)" name="notes" maxLength={400} error={fields.notes} />
          <details class="full co-more" open={more} onToggle={(e) => setMore((e.target as HTMLDetailsElement).open)}>
            <summary>{how === 'cod' ? 'Another number, a good time, or for somebody else' : 'When you come, or for somebody else'}</summary>
            <div class="co-fields">
              <Field label={how === 'cod' ? 'A good time for you' : 'When will you come?'} name="best_time" maxLength={80} placeholder={how === 'cod' ? 'After 5, or Saturday morning' : 'Today around 6'} error={fields.best_time} />
              <PhoneField label="Another number" name="second_phone" required={false} autocomplete="off" hint="If nobody answers on the first one." error={fields.second_phone} />
              {how === 'cod' && payHow === 'cash' && <Field label="Change for" name="change_for" maxLength={30} inputMode="numeric" placeholder="$100" hint="The driver brings it." error={fields.change_for} />}
              <Field label="It is for somebody else: their name" name="for_name" maxLength={80} autocomplete="off" hint={how === 'cod' ? 'Whoever opens the door pays, unless you paid before.' : undefined} error={fields.for_name} />
              <PhoneField label="Their number" name="for_phone" required={false} autocomplete="off" error={fields.for_phone} />
              <label class="co-keep full"><input type="checkbox" name="offers" /><span>Write to me on WhatsApp when there is an offer</span></label>
            </div>
          </details>
          <label class="co-keep full"><input type="checkbox" checked={remember} onChange={(e) => { const on = (e.target as HTMLInputElement).checked; setRemember(on); if (!on) keepDetails(null); }} /><span>Remember this on my device for next time</span></label>
        </div>
        </section>
      </div>

      <aside class="co-sum">
        <h2>Total</h2>
        <dl aria-busy={asking}>
          {!allAsked && <div><dt>{asked.length ? 'Items with a price' : 'Items'}</dt><dd class="num">{money(subtotal)}</dd></div>}
          {asked.map((l) => <div key={lineKey(l)}><dt>{l.name}</dt><dd>Price to agree</dd></div>)}
          {discount > 0 && <div><dt>Discount</dt><dd class="num">{money(-discount)}</dd></div>}
          <div><dt>{how === 'pickup' ? 'Pick up' : 'Delivery'}</dt><dd class="num">{feeUnknown ? 'We tell you by phone' : toFree === 0 && fee === 0 ? 'Free' : chooseArea ? 'Choose an area' : money(fee)}</dd></div>
          {allAsked ? <div class="sum"><dt>Total</dt><dd class="words">We agree it first</dd></div>
            : <div class="sum"><dt>{estimate ? 'About' : asked.length ? 'So far' : feeUnknown || chooseArea ? 'Before delivery' : payHow !== 'cash' ? `You pay with ${payHow === 'omt' ? 'OMT' : 'Whish'}` : how === 'pickup' ? 'You pay at the shop' : 'You pay in cash'}</dt><dd class="num">{money(total)}</dd></div>}
        </dl>
        {asked.length > 0 && <p class="soft">We call you with the price of {asked.length === 1 ? `the ${asked[0].name}` : 'these items'} first. Nothing is final until you say yes.</p>}
        {failed && !asking && failed.code !== 'not_configured' && !bagNote && (
          <div class="co-check"><p role="status">We could not check the prices just now, so this is an estimate. Your bag is safe.</p><button class="btn small" type="button" onClick={() => void refresh()}>Check again</button></div>
        )}
        {toFree !== null && toFree > 0 && !lostFree && !allAsked && <div class="co-free"><p class="soft">Add {money(toFree)} more and delivery is free.</p><progress max={freeOver} value={freeOver - toFree} aria-hidden="true" /></div>}
        <Promo applied={now?.promo_code ?? null} terms={now && [now.promo_until && `until ${niceDate(now.promo_until)}`, Number(now.promo_from) > 0 && `from ${money(Number(now.promo_from))}`, now.promo_first && 'for your first order'].filter(Boolean).join(', ')} problem={codeNote} lostFree={lostFree ? freeOver : 0} onApply={(c) => { setCodeNote(null); if (c === code) void refresh(c); else setCode(c); }} />
        {phase === 'ready' && (waits ? <Note>There is no connection just now. Your order waits here and goes out by itself when you are online again. Keep this page open. <button class="link" type="button" onClick={() => holdIt(false)}>Do not send it by itself</button></Note> : message && <Note>{message}</Note>)}
        <Truck phase={phase} label="Place order" price={allAsked ? '' : money(total)} disabled={Boolean(bagNote)} number={receipt?.order.number} eta={receipt?.order.eta ?? undefined} onGone={gone} />
        {chat && <a class="btn line wide" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Ask about this on WhatsApp</a>}
        <p class="soft">No account and no card needed.{payHow === 'cash' && ' You pay when you get it.'}{chat && ' A message is a question: only an order keeps these for you.'}</p>
        {terms.length > 0 && <details class="co-terms"><summary>{terms.some((t) => t.name.startsWith('Warranty')) ? 'Warranty and returns' : 'Returns'}</summary>{terms.map((t) => <div key={t.name}><b>{t.name}</b>{t.text.map((line) => <p key={line}>{line}</p>)}</div>)}</details>}
      </aside>
    </form>
  );
}

/** Somebody who decides together with somebody else, or a present somebody wishes for. */
function ShareBag({ link }: { link(): string }) {
  const [said, setSaid] = useState('');
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: 'A bag at iPhone World', url: link() });
      await navigator.clipboard.writeText(link());
      setSaid('Link copied');
      setTimeout(() => setSaid(''), 2600);
    } catch { /* They changed their mind. */ }
  };
  return <p class="co-share"><button class="link" type="button" onClick={() => void share()}>Send this bag to somebody</button><span role="status">{said}</span></p>;
}

/** A bag that came with a link. Nothing goes into their own bag without their tap. */
function SentBag({ own }: { own: boolean }) {
  const [sent, setSent] = useState<{ lines: BagLine[]; gone: number } | null>(null);
  const done = () => { history.replaceState(history.state, '', location.pathname + location.search); setSent(null); };
  useEffect(() => {
    const look = () => { const items = bagFrom(location.hash); if (items.length) void send<{ lines: BagLine[]; gone: number }>('bag', { items }).then(setSent, () => {}); };
    look();
    addEventListener('hashchange', look);
    return () => removeEventListener('hashchange', look);
  }, []);
  if (!sent) return null;
  return (
    <section class="co-goes co-sent"><h2>A bag somebody sent you</h2>
      {sent.lines.length > 0 && <ul>{sent.lines.map((l) => <li key={lineKey(l)}><Thumb line={l} /><span><b>{l.qty > 1 && `${l.qty} x `}{nameOf(l)}</b><span class="num">{l.priceOnRequest ? 'Ask for price' : money(l.price * l.qty)}</span></span></li>)}</ul>}
      {sent.gone > 0 && <p class="soft">{sent.lines.length ? `${sent.gone === 1 ? 'One more thing in it is' : `${sent.gone} more things in it are`} sold.` : 'What was in it is sold.'}</p>}
      <p class="co-sent-do">{sent.lines.length > 0 && <button class="btn small" type="button" onClick={() => { const all = sent.lines; done(); for (const l of all) addToBag(l, { once: true }); }}>{own ? 'Add it to my bag' : 'Put it in my bag'}</button>}<button class="btn small quiet" type="button" onClick={done}>{sent.lines.length ? 'No thanks' : 'Close'}</button></p>
    </section>
  );
}

/** Only where the browser offers it, and only after an order: nobody is asked while they look around. */
function Install() {
  const [gone, setGone] = useState(false);
  return gone ? null : <button class="btn quiet" type="button" onClick={() => { setGone(true); void install(); }}>Put the shop on your Home Screen</button>;
}

/** "Azmi street, near the bakery" is not enough for every driver. One tap adds the place on the map, and only then is it asked for. */
function Here({ at, onAt }: { at: string; onAt(spot: string): void }) {
  const [state, setState] = useState<'' | 'asking' | 'no'>('');
  const [can, setCan] = useState(false);
  useEffect(() => setCan('geolocation' in navigator && isSecureContext), []);
  if (!can) return null;
  const ask = () => {
    setState('asking');
    navigator.geolocation.getCurrentPosition(({ coords: c }) => {
      // A computer often knows only its town. That sends a driver to the wrong street.
      const exact = c.accuracy <= 300;
      onAt(exact ? `${c.latitude.toFixed(5)},${c.longitude.toFixed(5)}` : '');
      setState(exact ? '' : 'no');
    }, () => setState('no'), { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 });
  };
  return (
    <div class="co-here full">
      {at ? <p role="status"><Ico name="check" size={20} />The driver gets this place on the map. <button class="link" type="button" onClick={() => onAt('')}>Take it out</button></p>
        : <button class="btn small line" type="button" disabled={state === 'asking'} onClick={ask}>{state === 'asking' ? 'Looking for you' : 'Add where I am now'}</button>}
      {!at && <p class="hint" role="status">{state === 'no' ? 'We could not see exactly where you are. The address is enough.' : 'Only if the order comes to where you are. The driver finds you faster.'}</p>}
    </div>
  );
}

/** Where and when to pick it up. Only what the shop has filled in. */
function Pickup({ shop: { address, hours, mapUrl } }: { shop: Props['shop'] }) {
  return (
    <div class="co-where">
      {address && <p><b>{address.join(', ')}</b>{mapUrl && <> <a class="link" href={mapUrl} target="_blank" rel="noopener">Open the map</a></>}</p>}
      {hours && <p>{hours.map((h) => <span key={h}>{h}</span>)}</p>}
      <p>Wait for our call before you come. You pay at the shop.</p>
    </div>
  );
}

/** A note for one thing in the bag: the colour of a case, or a name for the box. Behind a tap, because most people need none. */
function LineNote({ name, note, onNote }: { name: string; note: string | undefined; onNote(text: string): void }) {
  const box = useRef<HTMLInputElement>(null), [open, setOpen] = useState(false);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);
  if (!open && !note) return <button class="link co-note" type="button" aria-label={`Add a note for ${name}`} onClick={() => setOpen(true)}>Add a note</button>;
  return <label class="co-note"><span class="sr">Note for {name}</span><input ref={box} maxLength={160} placeholder="Your note" value={note ?? ''} onInput={(e) => onNote((e.target as HTMLInputElement).value)} /></label>;
}

/** Where the money goes when somebody pays before they get it. Only what the shop typed. */
function SendMoney({ how, pay, amount, number }: { how: string; pay: Shop['pay']; amount: number | null; number: string }) {
  return (
    <div class="co-where co-send">
      <p><b>{amount === null ? 'We call you first with the whole price.' : `Send ${money(amount)} with ${how === 'omt' ? 'OMT' : 'Whish'}.`}</b></p>
      <p>{how === 'whish' ? <span>To the number <b class="num">{pay.whish}</b></span> : pay.omt?.map((line) => <span key={line}>{line}</span>)}<span>Write <b class="num">{number}</b> with it, so we know whose it is.</span></p>
    </div>
  );
}

function Promo({ applied, terms, problem, lostFree, onApply }: { applied: string | null; terms: string | null; problem: string | null; lostFree: number; onApply(code: string): void }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  if (applied) {
    return (
      <div class="promo-on">
        <p role="status"><b>{applied} applied.</b>{lostFree > 0 && ` With it your items come to less than ${money(lostFree)}, so delivery is no longer free.`}{terms && <small class="soft">It counts {terms}.</small>}</p>
        <button class="link" type="button" onClick={() => onApply('')}>Take the code off</button>
      </div>
    );
  }
  if (!open) return <button class="link" type="button" onClick={() => setOpen(true)}>I have a promo code</button>;
  const apply = () => onApply(input.current!.value.trim());
  return (
    <div class="promo">
      <label class="field"><span>Promo code</span><input ref={input} autocapitalize="characters" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }} /></label>
      <button class="btn small quiet" type="button" onClick={apply}>Apply</button>
      {problem && <p class="error" role="status">{problem}</p>}
    </div>
  );
}
