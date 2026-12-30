import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { forgetCard, linkCard, myCard, onCard, renewCard } from '~/client/card';
import { whatsappLink, type Shop } from '~/config/shop';
import { curves } from '~/config/logo';
import { begun, cardWords, placesOf, type Card, type GiftOffer } from '~/lib/gift';
import { money } from '~/lib/money';
import { Mark } from './Logo';
import { Field, Ico, Note, useSubmit, values } from './ui';
import './gift-card.css';

/** The card this browser knows, and every change of it. Nothing on the server and in the first picture, so both draw the same. */
export function useCard() {
  const [card, setCard] = useState<ReturnType<typeof myCard>>(null);
  useLayoutEffect(() => { setCard(myCard()); return onCard(() => setCard(myCard())); }, []);
  return card;
}

/** The card, small: six places, and which of them are full. */
export const Mini = ({ card }: { card: Card | null }) => <span class="gc-mini" aria-hidden="true">{placesOf(card).map((state, i) => <i key={i} data-is={state} />)}</span>;

/** One line about the card of the order that was just placed or found. Another card this browser knew before says nothing about it. */
export function CardLine({ number }: { number: string }) {
  const card = useCard();
  // An order that was too small fills no place, so there is nothing to tell about it.
  if (card?.by !== number || !(card.have + card.coming)) return null;
  const { title, text } = cardWords(card);
  return <p class="gc-line" role="status"><Mini card={card} /><span><b>{title}</b><small>{text}</small></span></p>;
}

interface Props {
  rules: GiftOffer;
  shop: Pick<Shop, 'whatsapp'>;
  /** `float` stays in a corner while the list scrolls by. `row` stands in the page, below the button that buys. */
  as: 'float' | 'row';
  /** On the page of a product that costs less than an order has to: nobody is told to start with it. */
  tooSmall?: boolean;
}

/**
 * The gift card where people shop. It is small, and shrinks to its six places while somebody scrolls down, so it does not stand in front of the
 * products. On a phone it waits until the filters have left its corner. A tap opens the whole card.
 */
export default function GiftCard(props: Props) {
  const { rules, as, tooSmall } = props, card = useCard();
  const [small, setSmall] = useState(false), [waits, setWaits] = useState(true), root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => void renewCard(), []);
  useEffect(() => {
    if (as !== 'float') return;
    const filters = document.querySelector('[data-stays]');
    let last = 0, came = Infinity;
    const place = () => {
      const under = !!filters && filters.getBoundingClientRect().bottom > root.current!.getBoundingClientRect().top;
      came = under ? Infinity : Math.min(came, scrollY);
      setWaits(under);
    };
    const look = () => {
      const moved = scrollY - last;
      // A finger that rests on the screen moves it a little.
      if (Math.abs(moved) < 24) return;
      last = scrollY;
      place();
      // Long enough with its words to be read once.
      setSmall(moved > 0 && scrollY > came + 240);
    };
    place();
    // Somebody may be far down already before this is ready.
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', place);
    return () => { removeEventListener('scroll', look); removeEventListener('resize', place); };
  }, [as]);
  const { title, text } = cardWords(card, rules.grows);
  const cheap = tooSmall && !begun(card);
  return (
    <section ref={root} class={`gc ${as}`} aria-label="Gift card" data-waits={(as === 'float' && waits) || undefined} data-small={small || undefined} data-pair={(rules.grows && !begun(card)) || undefined}>
      <button class="gc-open" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Mini card={card} /><span class="gc-words"><b>{cheap ? headline(card, rules) : title}</b> <small>{cheap ? `Orders from ${money(rules.smallest)} count` : text}</small></span>{as === 'row' && <Ico name="right" size={20} />}
      </button>
      {open && <Whole {...props} card={card} onClose={() => setOpen(false)} />}
    </section>
  );
}

/** What the window of the card is called. */
const headline = (card: Card | null, { grows }: GiftOffer) => {
  const { title, text } = cardWords(card, grows);
  return grows && !begun(card) ? `${title} ${text}` : title;
};

function Whole({ card, rules, shop, as, tooSmall, onClose }: Props & { card: Card | null; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [asking, setAsking] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const close = () => box.current?.close();
  const ready = card !== null && card.have >= card.places, started = begun(card);
  const chat = whatsappLink(shop, `Hello iPhone World, my gift card is full. One of my orders is ${card?.number}.`);
  const find = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await linkCard(v.number, v.phone); setAsking(false); });
  };
  return (
    <dialog class="gc-whole" ref={box} aria-labelledby="gc-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) close(); }}>
      <div class="gc-in">
        <div class="gc-card">
          <svg class="gc-curves" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{curves.map((c) => <path key={c.d} d={c.d} stroke-width={c.width * 3} stroke-opacity={c.opacity * 0.5} />)}</svg>
          <Mark class="gc-logo" />
          <ol data-grows={rules.grows || undefined} aria-label={`${card?.have ?? 0} of ${placesOf(card).length} places are full`}>{placesOf(card).map((state, i, all) => <li key={i} data-is={state}>{state === 'full' ? <Ico name="check" size={20} /> : i === all.length - 1 ? <Ico name="gift" size={rules.grows ? 28 : 20} /> : state === 'coming' ? <Ico name="track" size={20} /> : null}</li>)}</ol>
        </div>
        <button class="gc-close" type="button" aria-label="Close" onClick={close}><Ico name="close" size={20} /></button>
        <h2 id="gc-title">{headline(card, rules)}</h2>
        {ready ? <p>{card.gift ? <>Your six orders came to {money(Number(card.spent))}. This is yours: <b>{card.gift}</b>.</> : 'Tell us, and we give it to you.'}</p>
          : <p>{asking ? 'Tell us about one of your orders, and this phone or computer remembers your card.' : `Each order fills one place once you have it. When all six are full, you get a gift from us${rules.grows ? ', and what they cost together decides how big it is' : ''}.`}{started && !card.proven && ' Places you filled before show again when you have this order.'}</p>}
        {!ready && !asking && <p class="soft">Your phone number is the card, so there is nothing to sign up for.{rules.smallest > 0 && ` Orders from ${money(rules.smallest)} count, without delivery.`}</p>}
        {asking ? (
          <form method="post" class="gc-find" ref={form} noValidate onSubmit={find}>
            <Field label="Reference of an order" name="number" placeholder="IW-7K2MQX" autocomplete="off" autocapitalize="characters" spellcheck={false} error={fields.number} />
            <Field label="Phone number you gave us" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} />
            {message && !Object.keys(fields).length && <Note>{message}</Note>}
            <button class="btn lime wide" disabled={busy}>{busy ? 'Looking' : 'Find my card'}</button>
            <button class="link" type="button" onClick={() => setAsking(false)}>Back to the card</button>
          </form>
        ) : (
          <div class="gc-go">
            {ready ? <a class="btn lime wide" href={chat ?? '/contact'} {...(chat && { target: '_blank', rel: 'noopener' })}>Ask for my gift</a>
              : <button class="btn lime wide" type="button" onClick={close}>{started || tooSmall ? 'Keep shopping' : as === 'row' ? 'Start with this one' : 'Choose my first order'}</button>}
            {card ? <button class="link" type="button" onClick={forgetCard}>This is not my card</button> : <button class="link" type="button" onClick={() => setAsking(true)}>I ordered before</button>}
          </div>
        )}
      </div>
    </dialog>
  );
}
