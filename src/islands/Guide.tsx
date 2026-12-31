import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { myPhone, setPhone } from '~/client/phone';
import { anything, choiceQuery, match, unpack } from '~/lib/choice';
import { families, iphones } from '~/lib/fit';
import { advise, needs, type Need, type Option } from '~/lib/guide';
import { money } from '~/lib/money';
import { Field } from './ui';
import './guide.css';

/** The same as an `Option`, with its sizes and colours in short. */
export type Packed = Omit<Option, 'choices'> & { choices: string };
const amounts: Record<Need, number[]> = { case: [20, 40, 60], power: [25, 50, 100], audio: [50, 100, 250], phone: [300, 600, 1000] };

/** "I do not have one yet" is an answer too. */
const NONE = 'none';

/** Three questions, one at a time, then up to three products with the reason for each. A link can bring the answers with it. Without scripts the first question opens the shop. */
export default function Guide({ options: packed, asked = '' }: { options: Packed[]; /** The answers in the link, so the server draws what they lead to and nothing jumps. */ asked?: string }) {
  const options = useMemo(() => packed.map((o): Option => ({ ...o, choices: unpack(o.choices) })), [packed]);
  const here = needs.filter((n) => options.some((o) => o.need === n.slug));
  const [first] = useState(() => {
    const q = new URLSearchParams(asked), phone = q.get('for') ?? '', known = iphones.includes(phone), wish: Need | '' = here.find((n) => n.slug === q.get('need'))?.slug ?? '';
    return { wish, model: known ? phone : wish && NONE, budget: /^\d{1,5}$/.test(q.get('max') ?? '') ? q.get('max')! : '' };
  });
  const [step, setStep] = useState(first.wish ? 3 : 0);
  const [model, setModel] = useState(first.model);
  const [need, setNeed] = useState<Need | ''>(first.wish);
  const [budget, setBudget] = useState(first.budget);
  const [ready, setReady] = useState(false);
  const root = useRef<HTMLFormElement>(null), title = useRef<HTMLHeadingElement>(null), moved = useRef(false);

  // Read the remembered iPhone after the first render, so it matches what the server sent. But before anybody can
  // choose something: `useEffect` comes after the next picture, and would put the remembered one over their choice.
  useLayoutEffect(() => {
    const phone = myPhone();
    if (!new URLSearchParams(asked).has('for') && iphones.includes(phone)) setModel(phone);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams({ ...(model && model !== NONE && { for: model }), ...(step === 3 && need && { need }), ...(step === 3 && budget && { max: budget }) });
    history.replaceState(history.state, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  }, [model, need, budget, step, ready]);
  // Who listens to the page hears the next question, and on a phone its beginning is on the screen.
  const go = (to: number) => { moved.current = true; setStep(to); };
  useLayoutEffect(() => {
    if (!moved.current) return;
    title.current?.focus({ preventScroll: true });
    if (root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: 'start' });
  }, [step]);

  const phone = model === NONE ? '' : model;
  const most = Number(budget) > 0 ? Number(budget) : Number.POSITIVE_INFINITY;
  const advice = useMemo(() => (step === 3 && need ? advise(options, { model: phone, need, budget: most }, iphones) : null), [options, phone, need, most, step]);
  const wish = needs.find((n) => n.slug === need);
  const next = () => {
    // The first answer is remembered. After that it may be a present, so their own iPhone stays.
    if (step === 0 && phone && !myPhone()) setPhone(phone);
    go(step + 1);
  };
  const answered = [Boolean(model), Boolean(need), true][step];

  if (step === 3 && need && wish && advice) {
    const list = `/shop?${new URLSearchParams({ show: need === 'phone' ? 'all' : need, ...(phone && need !== 'phone' && { fits: phone }), ...(budget && { max: budget }) })}`;
    // Things nobody has checked are never advice. They are named, so nobody thinks the shop is empty.
    const open = advice.picks.length ? [] : options.flatMap((o) => {
      const m = o.need === need && o.fit === '?' ? match(o.choices, { ...anything, inStock: true, max: most }) : null;
      return m && m.best.price !== null ? [{ o, price: m.best.price }] : [];
    }).slice(0, 3);
    return (
      <form class="gd" ref={root} onSubmit={(e) => e.preventDefault()}>
        <Steps at={3} />
        <div class="gd-head">
          <h2 ref={title} tabIndex={-1}>{advice.picks.length > 1 ? 'We would look at these' : advice.picks.length ? 'We would take this one' : advice.from !== null ? 'Nothing for that much' : 'We do not have that today'}</h2>
          <p class="soft">{[wish.name, phone && `for the ${phone}`, budget && `up to ${money(most)}`].filter(Boolean).join(', ')}</p>
        </div>
        {advice.picks.length > 0 ? (
          <>
            <ul class="gd-picks">{advice.picks.map(({ option: o, choice, reasons }) => {
              const q = o.choices.length > 1 ? choiceQuery(choice) : '';
              return (
                <li key={o.slug}>
                  <a href={`/shop/${o.slug}${q && `?${q}`}`}><Shot image={o.image} /><span><b>{o.name}</b><small>{[choice.storage, choice.color].filter(Boolean).join(', ')}</small><strong class="num">{money(choice.price)}</strong></span></a>
                  <ul>{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                </li>
              );
            })}</ul>
            <a class="link gd-all" href={list}>See everything{need !== 'phone' && phone ? ` that fits the ${phone}` : ''}{budget ? ` up to ${money(most)}` : ''}</a>
          </>
        ) : advice.from !== null ? (
          <><p>{need !== 'phone' && phone ? `What fits the ${phone}` : 'What we have'} starts at {money(advice.from)}.</p><button class="btn gd-more" type="button" onClick={() => setBudget(String(Math.ceil(advice.from!)))}>Show me up to {money(Math.ceil(advice.from))}</button></>
        ) : <p>{phone && need !== 'phone' ? `Nothing of this kind here fits the ${phone}. ` : ''}Tell us what you are looking for, and we see if we can get it.</p>}
        {open.length > 0 && <div class="gd-open"><h3>In the shop today, but nobody has checked yet if these fit</h3><ul class="gd-picks">{open.map(({ o, price }) => <li key={o.slug}><a href={`/shop/${o.slug}`}><Shot image={o.image} /><span><b>{o.name}</b><strong class="num">{money(price)}</strong></span></a></li>)}</ul></div>}
        <div class="gd-go"><button class="btn quiet" type="button" onClick={() => go(0)}>Start again</button><a class="btn" href="/contact">Ask us</a></div>
      </form>
    );
  }

  return (
    <form class="gd" action="/shop" ref={root} onSubmit={(e) => { e.preventDefault(); if (answered) next(); }}>
      <Steps at={step} />
      {step === 0 && (
        <>
          <div class="gd-head"><h2 ref={title} tabIndex={-1}>Which iPhone is it for?</h2><p class="soft">Then we show only what fits it.</p></div>
          <Field label="iPhone" name="fits" value={model} onChange={(e) => setModel((e.target as unknown as HTMLSelectElement).value)}>
            <option value="">Choose one</option>
            <option value={NONE}>I do not have one yet</option>
            {families.map((f) => (f.models.length > 1 ? <optgroup key={f.name} label={`iPhone ${f.name}`}>{f.models.map((m) => <option key={m}>{m}</option>)}</optgroup> : <option key={f.name}>{f.models[0]}</option>))}
          </Field>
        </>
      )}
      {step === 1 && (
        <fieldset class="gd-needs">
          <legend><h2 ref={title} tabIndex={-1}>What should it do?</h2></legend>
          <div>{here.map((n) => <label class="choice" key={n.slug}><input type="radio" name="need" checked={need === n.slug} onChange={() => { setNeed(n.slug); if (n.slug !== need) setBudget(''); }} /><span><img src={`/photos/${n.photo}-500.webp`} alt="" width="500" height="500" /><b>{n.name}</b><small>{n.what}</small></span></label>)}</div>
        </fieldset>
      )}
      {step === 2 && need && (
        <>
          <div class="gd-head"><h2 ref={title} tabIndex={-1}>What is your budget?</h2><p class="soft">We show nothing that costs more. Leave it empty to see every price.</p></div>
          <Field label="In dollars" name="max" type="text" inputMode="numeric" placeholder="Any price" value={budget} onInput={(e) => setBudget((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 5))} />
          <div class="row" role="group" aria-label="Or choose a sum">{amounts[need].map((n) => <button class="amount" type="button" key={n} aria-pressed={budget === String(n)} onClick={() => setBudget(budget === String(n) ? '' : String(n))}>{money(n)}</button>)}</div>
        </>
      )}
      <div class="gd-go">{step > 0 ? <button class="btn quiet" type="button" onClick={() => go(step - 1)}>Back</button> : <span />}<button class="btn lime" disabled={ready && !answered}>{step === 2 ? 'Show me' : 'Next'}</button></div>
    </form>
  );
}

const Shot = ({ image }: { image: string | null }) => (image ? <img src={image} alt="" width="640" height="640" /> : <span class="gd-none" aria-hidden="true" />);
const Steps = ({ at }: { at: number }) => (
  <div class="gd-steps"><p>{at < 3 ? `Question ${at + 1} of 3` : 'Your answer'}</p><div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={3} aria-valuenow={at}>{[0, 1, 2].map((n) => <i key={n} data-done={n < at || undefined} data-now={n === at || undefined} />)}</div></div>
);
