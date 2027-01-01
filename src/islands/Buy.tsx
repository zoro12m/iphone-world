import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { addToBag, inBag, LIMIT, onBag } from '~/client/bag';
import { whatsappLink } from '~/config/shop';
import { send } from '~/client/send';
import { choiceQuery } from '~/lib/choice';
import { money } from '~/lib/money';
import { isPhone } from '~/lib/kind';
import { phoneProblem } from '~/lib/phone';
import { pieceName, sizeWord } from '~/lib/pieces';
import type { Color, Piece } from '~/lib/types';
import { Ico, need, Note, PhoneField, useCount, useSubmit, values } from './ui';
import './buy.css';

interface Props {
  /** The shop's number, and the full address of this page for the message. */
  whatsapp: string | null;
  url: string;
  product: {
    slug: string; name: string; price: number; compareAt: number | null; preorder: boolean; priceOnRequest: boolean;
    /** For a pre-order, and for what is still to come: when it is expected, in the words of the shop. */
    arrives: string; coming: boolean;
    /** What each size cost before an offer. */
    before: Record<string, number>;
    storageOptions: string[]; storagePrices: Record<string, number>; colors: Color[]; images: { url: string; color: string | null }[];
    /** Every colour in every size, with how many there are. */
    pieces: Piece[];
    /** A pre-owned one that is sold does not come back: the page with others. */
    gone: string | null;
  };
}

/** Shows the photo of the chosen colour, if there is one. The gallery listens for this. */
const showColor = (name: string) => document.dispatchEvent(new CustomEvent('iw:colour', { detail: name }));

export default function Buy({ product: p, whatsapp, url }: Props) {
  const colorNamed = (name: string) => p.colors.find((c) => c.name === name) ?? null;
  // Opens on something that can be bought today.
  const first = p.pieces.find((x) => x.stock > 0) ?? p.pieces[0];
  const [color, setColor] = useState(() => (p.preorder ? p.colors[0] ?? null : colorNamed(first.color)));
  const [storage, setStorage] = useState(() => (p.preorder ? p.storageOptions[0] : first.storage) || null);
  const [wanted, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [, look] = useState(0);
  /** The server does not know the bag. It counts from the first moment in the browser. */
  const [ready, setReady] = useState(false);
  const [away, setAway] = useState(false);
  const timer = useRef(0);
  const go = useRef<HTMLDivElement>(null);
  const price = storage ? Number(p.storagePrices[storage] ?? p.price) : p.price;
  const shown = useCount(price), old = Number((storage && p.before[storage]) || p.compareAt || 0);
  /** How many there are of a colour and size. Nobody counts what is still to come. */
  const left = (size: string | null, name: string | undefined) => (p.preorder ? 10 : p.pieces.find((x) => x.storage === (size ?? '') && x.color === (name ?? ''))?.stock ?? 0);
  const here = left(storage, color?.name);
  const available = here > 0;
  const most = Math.min(LIMIT, here);
  const taken = ready ? inBag({ slug: p.slug, storage, color: color?.name ?? null }) : 0;
  /** How many more can go into the bag. */
  const room = Math.max(0, most - taken);
  const full = available && !room;
  const qty = Math.max(1, Math.min(wanted, room));
  const others = p.pieces.filter((x) => x.stock > 0);
  // When this one is gone: the same colour in another size first, then the same size in another colour.
  const near = (x: Piece) => (x.color === (color?.name ?? '') ? 0 : x.storage === (storage ?? '') ? 1 : 2);
  const instead = available ? [] : [...others].sort((a, b) => near(a) - near(b)).slice(0, 3);

  /** Chosen by hand: the address follows, so coming back or sharing the link opens the same one. */
  const choose = (c: Color | null, size: string | null) => {
    if (c && c !== color) showColor(c.name);
    setColor(c);
    setStorage(size);
    const q = new URLSearchParams(location.search);
    for (const [name, value] of [['storage', p.storageOptions.length > 1 && size], ['colour', p.colors.length > 1 && c?.name]] as const) {
      if (value) q.set(name, value);
      else q.delete(name);
    }
    history.replaceState(history.state, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  };
  useLayoutEffect(() => { setReady(true); return onBag(() => look((n) => n + 1)); }, []);
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search);
    const found = colorNamed(asked.get('colour') ?? '');
    const size = p.storageOptions.find((s) => s === asked.get('storage'));
    const here = p.pieces.filter((x) => x.stock > 0);
    // A link with both opens exactly that one, also when it is sold out. With one of them, the other is something we have.
    const c = found ?? (size && !p.preorder ? colorNamed((here.find((x) => x.storage === size) ?? first).color) : color);
    const s = size ?? (found && !left(storage, found.name) ? here.find((x) => x.color === found.name)?.storage || storage : storage);
    if (c !== color) setColor(c);
    if (s !== storage) setStorage(s);
    // The page itself always starts with the first photo.
    if (c && c !== p.colors[0]) showColor(c.name);
  }, []);
  useEffect(() => {
    if (!go.current) return setAway(false);
    // On a phone, the price and the button stay in reach once the real ones have scrolled away.
    const seen = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { rootMargin: '0px 0px 100000px 0px' });
    seen.observe(go.current);
    return () => seen.disconnect();
  }, [available]);

  const add = (once = false) => {
    // Everything there is lies in the bag already, so the bag is where it goes on. Not on a second tap by accident.
    if (full && !once) { if (!added) location.assign('/checkout'); return; }
    addToBag({ slug: p.slug, name: p.name, price, priceOnRequest: p.priceOnRequest, image: p.images.find((i) => i.color === color?.name)?.url ?? p.images[0]?.url ?? null, storage, color: color?.name ?? null, hex: color?.hex ?? null, qty, most: p.preorder ? undefined : here }, { once });
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2600);
  };
  const label = p.priceOnRequest ? 'Ask for price' : money(price);
  // The message is a question that is ready to send: what it is, which one, and a link that opens the same one.
  const asks = p.gone ? 'do you have another one like this?' : !available ? (p.coming ? 'when does this come in?' : 'when will you have this again?') : p.priceOnRequest ? 'what does this cost today?' : p.preorder ? 'when does this arrive?' : 'do you still have this?';
  const one = choiceQuery({ storage: p.storageOptions.length > 1 ? storage ?? '' : '', color: p.colors.length > 1 ? color?.name ?? '' : '' });
  const which = [`${qty > 1 ? `${qty} x ` : ''}${p.name}`, storage, color?.name, available && !p.priceOnRequest && money(price * qty)].filter(Boolean).join(', ');
  const chat = whatsappLink({ whatsapp }, `Hello iPhone World, ${asks}\n${which}\n${url}${one && `?${one}`}`);
  const stock = p.gone ? 'Sold' : !available ? (p.coming && !others.length ? (p.arrives ? `Expected ${p.arrives}` : 'Coming soon') : 'Sold out for now') : p.preorder ? 'On pre-order' : here === 1 ? 'In stock, last one' : here === 2 ? 'In stock, two left' : 'In stock';

  return (
    <div class="buy">
      <div class="buy-top">
        <p class="buy-price num">
          <span aria-hidden="true">{p.priceOnRequest ? label : money(shown)}</span>
          <span class="sr" aria-live="polite">{label}</span>
          {!p.priceOnRequest && old > price ? <s><span class="sr">Before: </span>{money(old)}</s> : null}
        </p>
        <p class={`buy-stock ${!available ? 'out' : !p.preorder && here <= 2 ? 'few' : ''}`}>{stock}</p>
      </div>
      {p.colors.length > 0 && (
        <fieldset>
          <legend><b>Colour</b> {color?.name}</legend>
          <div class="swatches">
            {p.colors.map((c) => (
              <label class="swatch" style={{ '--c': c.hex }} key={c.name} data-gone={(others.length > 0 && !left(storage, c.name)) || undefined}><input type="radio" name="colour" checked={color?.name === c.name} onChange={() => choose(c, storage)} /><span /><span class="sr">{c.name}{others.length > 0 && !left(storage, c.name) && ', sold out'}</span></label>
            ))}
          </div>
        </fieldset>
      )}
      {p.storageOptions.length > 0 && (
        <fieldset>
          <legend><b>{sizeWord(p.storageOptions)}</b></legend>
          <div class="choices">
            {p.storageOptions.map((s) => {
              const extra = Number(p.storagePrices[s] ?? p.price);
              // On a product that is gone altogether, saying it on every size as well would only be noise.
              const gone = others.length > 0 && !left(s, color?.name);
              return <label class="choice" key={s} data-gone={gone || undefined}><input type="radio" name="storage" checked={storage === s} onChange={() => choose(color, s)} /><span>{s}{gone ? <small>Sold out</small> : !p.priceOnRequest && p.storageOptions.length > 1 && <small class="num">{money(extra)}</small>}</span></label>;
            })}
          </div>
        </fieldset>
      )}
      {available ? (
        <div class="buy-go" ref={go}>
          {room > 1 && (
            <div class="buy-qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="One less" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg></button>
              <span class="num" aria-live="polite">{qty}</span>
              <button type="button" aria-label="One more" disabled={qty >= room} onClick={() => setQty(qty + 1)}><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12" /></svg></button>
            </div>
          )}
          <button class="btn add" type="button" onClick={() => add()} data-added={added || full}>
            <span class="a" aria-hidden={full}>{p.preorder ? 'Pre-order' : 'Add to bag'}</span>
            <span class="b" aria-hidden={!added && !full}><svg viewBox="0 0 24 24" width="22" height="22"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>In your bag</span>
          </button>
          <a class="btn lime now" href="/checkout" onClick={() => add(true)}>Buy now</a>
          {full && <p class="soft">{here > LIMIT || p.preorder ? `One order takes ${LIMIT} at most.` : here === 1 ? 'This is the only one we have, and it is in your bag.' : `We have ${here} of these, and all of them are in your bag.`}</p>}
          {p.preorder && <p class="soft">{p.arrives ? `Expected ${p.arrives}. ` : 'It is not here yet. We call you with the day it arrives. '}You pay nothing now, only when you get it.</p>}
          {p.priceOnRequest && <p class="soft">We call you with the price first. Nothing is final until you say yes.</p>}
        </div>
      ) : p.gone ? (
        <div class="buy-gone"><p>This {isPhone({ name_en: p.name }) ? 'phone' : 'one'} is sold.{p.gone.includes('show=') && ' There are others to look at.'}</p><a class="btn lime wide" href={p.gone}>{p.gone.endsWith('show=pre-owned') ? 'See our other pre-owned iPhones' : p.gone.includes('show=') ? 'See the others' : 'See what we have now'}</a></div>
      ) : (
        <>
          {instead.length > 0 && (
            <div class="buy-instead">
              <p>We have it now in</p>
              <div>{instead.map((x) => <button class="btn small quiet" type="button" key={pieceName(x)} onClick={() => choose(colorNamed(x.color) ?? color, x.storage || null)}>{pieceName(x)}</button>)}</div>
            </div>
          )}
          <StockAlert key={`${storage}|${color?.name}`} slug={p.slug} storage={storage} color={color?.name ?? null} one={others.length > 0} coming={p.coming} />
        </>
      )}
      {chat && <a class="btn line buy-chat" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />{!available ? 'Ask on WhatsApp' : p.priceOnRequest ? 'Ask the price on WhatsApp' : 'Ask about this on WhatsApp'}</a>}
      {available && !p.preorder && !p.priceOnRequest && price >= 20 && <Cheaper slug={p.slug} storage={storage} price={price} />}
      {available && (
        <div class="buy-bar" data-on={away} inert={!away}>
          <span><b>{p.name}</b><small class="num">{[label, storage].filter(Boolean).join(', ')}</small></span>
          <button class="btn small" type="button" onClick={() => add()}>{added || full ? 'In your bag' : 'Add to bag'}</button>
        </div>
      )}
      <p class="sr" role="status">{added ? `${p.name} is in your bag` : ''}</p>
    </div>
  );
}

/** Somebody who waits for a lower price leaves their number. Behind one line, because most do not. */
function Cheaper({ slug, storage, price }: { slug: string; storage: string | null; price: number }) {
  const [open, setOpen] = useState(false), [done, setDone] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => { if (open) form.current?.querySelector('input')?.focus(); }, [open]);
  if (done) return <p class="notice good" role="status">Saved. We will message you if it costs less than {money(price)}.</p>;
  if (!open) return <button class="link buy-cheaper" type="button" onClick={() => setOpen(true)}>Tell me if it gets cheaper</button>;
  return (
    <form method="post" class="buy-alert" ref={form} noValidate onSubmit={(e) => {
      e.preventDefault();
      const { phone } = values(e.currentTarget as HTMLFormElement);
      void run(async () => { need({ phone: phoneProblem(phone) }); await send('wishes', { kind: 'price', slug, phone, storage: storage ?? '' }); setDone(true); });
    }}>
      <p>It costs <b class="num">{money(price)}</b>today. Leave your number and we will message you if it costs less.</p>
      <PhoneField error={fields.phone} />
      {message && !fields.phone && <Note>{message}</Note>}
      <button class="btn wide" disabled={busy}>{busy ? 'Saving' : 'Tell me if it gets cheaper'}</button>
    </form>
  );
}

/** `one`: only this size and colour is gone, not the whole product. */
function StockAlert({ slug, storage, color, one, coming }: { slug: string; storage: string | null; color: string | null; one: boolean; coming: boolean }) {
  const [done, setDone] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  const never = coming && !one, when = never ? 'when it is here' : 'when it is back';
  if (done) return <p class="notice good" role="status">Saved. We will message you {when}.</p>;
  return (
    <form method="post" class="buy-alert" ref={form} noValidate onSubmit={(e) => {
      e.preventDefault();
      const { phone } = values(e.currentTarget as HTMLFormElement);
      void run(async () => { need({ phone: phoneProblem(phone) }); await send('stock-alerts', { slug, phone, storage: storage ?? '', color: color ?? '' }); setDone(true); });
    }}>
      <p><b>{one ? `${pieceName({ storage: storage ?? '', color: color ?? '' })} is sold out.` : never ? 'It is not here yet.' : 'Sold out for now.'}</b> Leave your number and we will message you {when}.</p>
      <PhoneField error={fields.phone} />
      {message && !fields.phone && <Note>{message}</Note>}
      <button class="btn wide" disabled={busy}>{busy ? 'Saving' : `Tell me ${when}`}</button>
    </form>
  );
}
