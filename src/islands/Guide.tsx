import { useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { myPhone, setPhone } from '~/client/phone';
import { choiceQuery, unpack } from '~/lib/choice';
import { families, iphones } from '~/lib/fit';
import { advise, needs, type Need, type Option } from '~/lib/guide';
import { money } from '~/lib/money';
import { Field } from './ui';
import './guide.css';

/** The same as an `Option`, with its sizes and colours in short. */
export type Packed = Omit<Option, 'choices'> & { choices: string };
const amounts: Record<Need, number[]> = { case: [20, 40, 60], power: [25, 50, 100], audio: [50, 100, 250], phone: [300, 600, 1000] };

/** Three questions, then up to three products with the reason for each. Without scripts it is a filter form for the shop. */
export default function Guide({ options: packed }: { options: Packed[] }) {
  const options = useMemo(() => packed.map((o): Option => ({ ...o, choices: unpack(o.choices) })), [packed]);
  const here = needs.filter((n) => options.some((o) => o.need === n.slug));
  const [model, setModel] = useState('');
  const [need, setNeed] = useState<Need | ''>('');
  const [budget, setBudget] = useState('');
  const [ready, setReady] = useState(false);

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent. But before anybody can
  // choose something: `useEffect` comes after the next picture, and would put the remembered one over their choice.
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search);
    const phone = asked.get('for') ?? myPhone();
    if (iphones.includes(phone)) setModel(phone);
    if (here.some((n) => n.slug === asked.get('need'))) setNeed(asked.get('need') as Need);
    if (/^\d{1,5}$/.test(asked.get('max') ?? '')) setBudget(asked.get('max')!);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams({ ...(model && { for: model }), ...(need && { need }), ...(budget && { max: budget }) });
    history.replaceState(history.state, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  }, [model, need, budget, ready]);

  const most = Number(budget) > 0 ? Number(budget) : Number.POSITIVE_INFINITY;
  const advice = useMemo(() => (need ? advise(options, { model, need, budget: most }, iphones) : null), [options, model, need, most]);
  const wish = needs.find((n) => n.slug === need);
  const list = `/shop?${new URLSearchParams({ show: need === 'phone' ? 'all' : need, ...(model && need !== 'phone' && { fits: model }), ...(budget && { max: budget }) })}`;

  return (
    <form class="gd" action="/shop" onSubmit={(e) => e.preventDefault()}>
      <div class="gd-ask">
        <Field label="Which iPhone is it for?" name="fits" value={model} onChange={(e) => {
          const next = (e.target as unknown as HTMLSelectElement).value;
          setModel(next);
          // The first answer is remembered. After that it may be a present, so their own iPhone stays.
          if (next && !myPhone()) setPhone(next);
        }}>
          <option value="">There is none yet</option>
          {families.map((f) => (f.models.length > 1 ? <optgroup key={f.name} label={`iPhone ${f.name}`}>{f.models.map((m) => <option key={m}>{m}</option>)}</optgroup> : <option key={f.name}>{f.models[0]}</option>))}
        </Field>
        <fieldset class="gd-needs">
          <legend class="label">What should it do?</legend>
          <div class="choices">{here.map((n) => <label class="choice" key={n.slug}><input type="radio" name="show" value={n.slug === 'phone' ? 'all' : n.slug} checked={need === n.slug} onChange={() => setNeed(n.slug)} /><span><img src={`/photos/${n.photo}-500.webp`} alt="" width="500" height="500" /><b>{n.name}</b><small>{n.what}</small></span></label>)}</div>
        </fieldset>
        <div class="gd-budget">
          <Field label="Up to how much? (optional)" name="max" type="text" inputMode="numeric" placeholder="Any price" value={budget} hint="In dollars. We show nothing that costs more." onInput={(e) => setBudget((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 5))} />
          <div class="gd-sums">{amounts[need || 'power'].map((n) => <button class="btn small quiet" type="button" key={n} aria-pressed={budget === String(n)} onClick={() => setBudget(budget === String(n) ? '' : String(n))}>{money(n)}</button>)}</div>
        </div>
        <noscript><button class="btn lime">Show me</button></noscript>
      </div>
      <div class="gd-out" aria-live="polite">
        {!advice || !wish ? <p class="gd-wait">Choose what it should do, and what suits you shows here.</p> : advice.picks.length ? (
          <>
            <h2>{advice.picks.length === 1 ? 'We would take this one' : 'We would look at these'}</h2>
            <ul>{advice.picks.map(({ option: o, choice, reasons }) => {
              const q = o.choices.length > 1 ? choiceQuery(choice) : '';
              return (
                <li key={o.slug}>
                  <a href={`/shop/${o.slug}${q && `?${q}`}`}>
                    {o.image ? <img src={o.image} alt="" width="640" height="640" /> : <span class="gd-none" aria-hidden="true" />}
                    <span><b>{o.name}</b><small>{[choice.storage, choice.color].filter(Boolean).join(', ')}</small><strong class="num">{money(choice.price)}</strong></span>
                  </a>
                  <ul>{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                </li>
              );
            })}</ul>
            <a class="link" href={list}>See everything{need !== 'phone' && model ? ` that fits the ${model}` : ''}{budget ? ` up to ${money(most)}` : ''}</a>
          </>
        ) : advice.from !== null ? (
          <div class="gd-empty"><h2>Nothing for that much</h2><p>{need !== 'phone' && model ? `What fits the ${model}` : 'What we have'} starts at {money(advice.from)}.</p><button class="btn" type="button" onClick={() => setBudget(String(Math.ceil(advice.from!)))}>Show me up to {money(Math.ceil(advice.from))}</button></div>
        ) : (
          <div class="gd-empty"><h2>We do not have that today</h2><p>{model && need !== 'phone' ? `Nothing here to ${wish.name.toLowerCase().replace(' it', ' an')} ${model}. ` : ''}Tell us what you are looking for, and we see if we can get it.</p><a class="btn" href="/contact">Ask us</a></div>
        )}
      </div>
    </form>
  );
}
