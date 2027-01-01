import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { keepRef } from '~/client/mine';
import { myPhone } from '~/client/phone';
import { send, submissionKey } from '~/client/send';
import { whatsappLink } from '~/config/shop';
import { iphones, modelOf } from '~/lib/fit';
import { money } from '~/lib/money';
import { batteries, conditions, estimate, leftToPay } from '~/lib/trade-in';
import type { TradeInValue } from '~/lib/types';
import { Field, Ico, need, Note, PhoneField, useCount, useKept, useSubmit, values, who } from './ui';
import './trade-in.css';

/** A phone somebody can have for their old one. */
export interface Next { name: string; storage: string; price: number; href: string }
interface Props {
  prices: TradeInValue[];
  /** Phones that are there now, for "what would I pay". */
  phones?: Next[];
  whatsapp: string | null;
}

const key = submissionKey('trade-in');
const OTHER = 'Another model';
/** The sizes an iPhone came in. Asked with a tap, also where the shop has no price for it. */
const usual = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB'];
const label = (p: Next) => [p.name, p.storage].filter(Boolean).join(', ');

export default function TradeIn({ prices, phones = [], whatsapp }: Props) {
  const models = useMemo(() => [...new Set(prices.map((p) => p.model))], [prices]);
  /** The shop prices the others when it has seen the answers. */
  const rest = iphones.filter((m) => !models.includes(m));
  const [model, setModel] = useState(models[0] ?? '');
  const sizes = prices.filter((p) => p.model === model);
  const [storage, setStorage] = useState('');
  const size = sizes.find((s) => s.storage === storage) ?? sizes[0];
  const [condition, setCondition] = useState<string>('');
  const [battery, setBattery] = useState('');
  const [wanted, setWanted] = useState('');
  const [sent, setSent] = useState<{ number: string } | null>(null);
  const { busy, message, fields, form, run } = useSubmit();

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent. But before anybody can
  // choose something: `useEffect` comes after the next picture, and would put the remembered one over their choice.
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search);
    const phone = asked.get('model') ?? myPhone();
    if (models.includes(phone) || rest.includes(phone)) setModel(phone);
    if (asked.get('storage')) setStorage(asked.get('storage')!);
    if (conditions.some((c) => c.slug === asked.get('condition'))) setCondition(asked.get('condition')!);
    const next = phones.find((p) => label(p) === asked.get('for'));
    if (next) setWanted(label(next));
  }, []);

  /** Before somebody said how it looks, only the most it can be worth is true. */
  const range = size ? estimate(Number(size.value), condition || 'flawless', battery) : { low: 0, high: 0 };
  const next = phones.find((p) => label(p) === wanted);
  const pay = next && size && condition ? leftToPay(next.price, range) : null;
  /** Not chosen yet: the three cheapest phones that are newer than theirs, each with what is left to pay. Nobody trades in for an older one. */
  const named = rest.includes(model), age = (name: string) => iphones.indexOf(modelOf(name) ?? ''), mine = age(model);
  const ideas = !next && size && condition ? phones.filter((p) => p.price > range.high && age(p.name) >= 0 && age(p.name) < mine).sort((a, b) => a.price - b.price).filter((p, i, all) => all.findIndex((x) => x.name === p.name) === i).slice(0, 3) : [];
  const low = useCount(range.low);
  const high = useCount(range.high);

  const cleared = useKept(form, 'trade-in', ['name', 'phone', 'other', 'otherStorage'], [model]);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      need({ which: !model && 'Choose your iPhone.', model: model === OTHER && (v.other ?? '').trim().length < 2 && 'Write which model it is.', storage: model === OTHER && (v.otherStorage ?? '').trim().length < 2 ? 'Write the storage size, like 128GB.' : named && !usual.includes(storage) && 'Choose the storage. It is in Settings, General, About.', condition: !condition && 'Choose the condition.', ...who(v) });
      const result = await send<{ number: string }>('trade-ins', {
        key: key.get(), model: size || named ? model : v.other, storage: size?.storage ?? (named ? storage : v.otherStorage), condition, battery, wanted, name: v.name, phone: v.phone,
      });
      key.done();
      cleared();
      keepRef(result.number);
      setSent(result);
    });
  };

  // The same question for whoever would rather send a photo of the phone. It carries what they chose and nothing else.
  const state = conditions.find((c) => c.slug === condition), charge = batteries.find((b) => b.slug === battery && b.slug);
  const chat = whatsappLink({ whatsapp }, `Hello iPhone World, I want to trade in ${size || named ? `my ${[model, size ? size.storage : usual.includes(storage) && storage].filter(Boolean).join(', ')}` : 'my phone'}.${state ? ` Condition: ${state.name.toLowerCase()}.` : ''}${charge ? ` Battery: ${charge.name.toLowerCase()}.` : ''}${wanted ? ` I would like the ${wanted}.` : ''} What is it worth?`);

  if (sent) {
    return (
      <div class="ti-done" role="status">
        <h2>We have your request</h2>
        <p>Your reference is <strong class="num">{sent.number}</strong>. We will contact you with an offer{wanted && ` for your phone, and with what is left to pay for the ${wanted}`}. The final price is agreed after we see the phone.</p>
        <a class="btn" href={`/track?ref=${sent.number}`}>Follow this trade-in</a>
      </div>
    );
  }

  return (
    <form method="post" class="ti" onSubmit={submit} ref={form} noValidate>
      <div class="ti-ask">
        <Field label="Your iPhone" name="model" value={model} error={fields.which} onChange={(e) => setModel((e.target as unknown as HTMLSelectElement).value)}>
          {!models.length && <option value="">Choose your iPhone</option>}
          {models.map((m) => <option key={m}>{m}</option>)}
          {models.length ? <optgroup label="We look at it and make an offer">{rest.map((m) => <option key={m}>{m}</option>)}</optgroup> : rest.map((m) => <option key={m}>{m}</option>)}
          <option>{OTHER}</option>
        </Field>
        {size ? (
          <fieldset>
            <legend class="label">Storage</legend>
            <div class="choices">
              {sizes.map((s) => (
                <label class="choice" key={s.storage}><input type="radio" name="storage" checked={s === size} onChange={() => setStorage(s.storage)} /><span>{s.storage}</span></label>
              ))}
            </div>
          </fieldset>
        ) : named ? (
          <fieldset>
            <legend class="label">Storage</legend>
            <div class="choices">
              {usual.map((s) => <label class="choice" key={s}><input type="radio" name="storage" checked={s === storage} aria-invalid={fields.storage ? 'true' : undefined} onChange={() => setStorage(s)} /><span>{s}</span></label>)}
            </div>
            {fields.storage && <p class="error">{fields.storage}</p>}
          </fieldset>
        ) : model === OTHER && (
          <div class="ti-pair">
            <Field label="Which model?" name="other" error={fields.model} required />
            <Field label="Storage" name="otherStorage" error={fields.storage} placeholder="128GB" required />
          </div>
        )}
        <fieldset>
          <legend class="label">Condition</legend>
          <div class="choices two">
            {conditions.map((c) => (
              <label class="choice" key={c.slug}><input type="radio" name="condition" checked={condition === c.slug} aria-invalid={fields.condition ? 'true' : undefined} onChange={() => { setCondition(c.slug); }} /><span>{c.name}<small>{c.what}</small></span></label>
            ))}
          </div>
          {fields.condition && <p class="error">{fields.condition}</p>}
        </fieldset>
        <fieldset>
          <legend class="label">Battery health</legend>
          <p class="hint">Settings, Battery, Battery Health</p>
          <div class="choices">
            {batteries.map((b) => (
              <label class="choice" key={b.slug}><input type="radio" name="battery" checked={battery === b.slug} onChange={() => setBattery(b.slug)} /><span>{b.name}</span></label>
            ))}
          </div>
        </fieldset>
        {phones.length > 0 && (
          <Field label="What would you like for it? (optional)" name="wanted" value={wanted} onChange={(e) => setWanted((e.target as unknown as HTMLSelectElement).value)}>
            <option value="">I do not know yet</option>
            {phones.map((p) => <option key={label(p)} value={label(p)}>{label(p)}: {money(p.price)}</option>)}
          </Field>
        )}
      </div>

      <div class="ti-offer">
        {size ? (
          <>
            <p class="ti-label">Your {model} is worth {condition ? 'about' : 'up to'}</p>
            <p class="ti-price num" aria-hidden="true">{condition && <>{money(low)}<span> to </span></>}{money(high)}</p>
            <p class="sr" aria-live="polite">{condition ? `${money(range.low)} to ${money(range.high)}` : `Up to ${money(range.high)}`}</p>
            {!condition && <p class="ti-small">Choose the condition and you see what yours is worth.</p>}
          </>
        ) : <p class="ti-price words">We will price it for you</p>}
        {next && (
          <div class="ti-next">
            <p>{label(next)}<span class="num">{money(next.price)}</span></p>
            {pay ? <p aria-live="polite">{pay.high === 0 ? 'Your phone covers it' : 'Left to pay, about'}{pay.high > 0 && <b class="num">{pay.low === pay.high ? money(pay.high) : `${money(pay.low)} to ${money(pay.high)}`}</b>}</p> : <p>We take off what your phone is worth.</p>}
            <a class="link" href={next.href}>See this phone</a>
          </div>
        )}
        {ideas.length > 0 && (
          <div class="ti-next ti-ideas"><p>With your phone you pay about</p>
            <ul>{ideas.map((p) => { const left = leftToPay(p.price, range); return <li key={label(p)}><button type="button" onClick={() => setWanted(label(p))}><span>{label(p)}</span><b class="num">{money(left.high)}</b></button></li>; })}</ul></div>
        )}
        <p class="ti-small">{size && 'This is an estimate of today. '}The price depends on the glass, the battery and whether everything works, and we {size ? 'confirm' : 'agree'} it after we check the phone.</p>
        <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
        <PhoneField error={fields.phone} />
        {message && <Note>{message}</Note>}
        <button class="btn wide" disabled={busy}>{busy ? 'Sending' : 'Ask for an offer'}</button>
        {chat && <a class="btn line wide" href={chat} target="_blank" rel="noopener"><Ico name="whatsapp" size={21} />Ask on WhatsApp</a>}
      </div>
    </form>
  );
}
