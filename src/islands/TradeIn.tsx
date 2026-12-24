import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { myPhone, onPhone } from '~/client/phone';
import { send, submissionKey } from '~/client/send';
import { money } from '~/lib/money';
import { batteries, conditions, estimate, leftToPay } from '~/lib/trade-in';
import type { TradeInValue } from '~/lib/types';
import { Field, Note, useCount, useSubmit, values } from './ui';
import './trade-in.css';

/** A phone somebody can have for their old one. */
export interface Next { name: string; storage: string; price: number; href: string }
interface Props {
  prices: TradeInValue[];
  /** The short version for the home page: estimate only, then a link to the full form. */
  short?: boolean;
  /** Phones that are there now, for "what would I pay". */
  phones?: Next[];
}

const key = submissionKey('trade-in');
const OTHER = 'Another model';
const label = (p: Next) => [p.name, p.storage].filter(Boolean).join(', ');

export default function TradeIn({ prices, short = false, phones = [] }: Props) {
  const models = useMemo(() => [...new Set(prices.map((p) => p.model))], [prices]);
  const [model, setModel] = useState(models[0] ?? OTHER);
  const sizes = prices.filter((p) => p.model === model);
  const [storage, setStorage] = useState('');
  const size = sizes.find((s) => s.storage === storage) ?? sizes[0];
  const [condition, setCondition] = useState<string>('good');
  const [battery, setBattery] = useState('');
  const [wanted, setWanted] = useState('');
  const [sent, setSent] = useState<{ number: string } | null>(null);
  const { busy, message, fields, form, run } = useSubmit();

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent. But before anybody can
  // choose something: `useEffect` comes after the next picture, and would put the remembered one over their choice.
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search);
    const know = (wanted: string) => { if (models.includes(wanted)) setModel(wanted); };
    know(asked.get('model') ?? myPhone());
    if (short) onPhone(() => know(myPhone()));
    if (asked.get('storage')) setStorage(asked.get('storage')!);
    if (conditions.some((c) => c.slug === asked.get('condition'))) setCondition(asked.get('condition')!);
    const phone = phones.find((p) => label(p) === asked.get('for'));
    if (phone) setWanted(label(phone));
  }, []);

  const range = size ? estimate(Number(size.value), condition, battery) : { low: 0, high: 0 };
  const next = phones.find((p) => label(p) === wanted);
  const pay = next && size ? leftToPay(next.price, range) : null;
  const low = useCount(range.low);
  const high = useCount(range.high);

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      const result = await send<{ number: string }>('trade-ins', {
        key: key.get(), model: size ? model : v.other, storage: size?.storage ?? v.otherStorage, condition, battery, wanted, name: v.name, phone: v.phone,
      });
      key.done();
      setSent(result);
    });
  };

  if (sent) {
    return (
      <div class="ti-done" role="status">
        <h2>We have your request</h2>
        <p>Your reference is <strong class="num">{sent.number}</strong>. We will contact you with an offer{wanted && ` for your phone, and with what is left to pay for the ${wanted}`}. The final price is agreed after we see the phone.</p>
        <a class="btn" href={`/track?ref=${sent.number}`}>Follow this trade-in</a>
      </div>
    );
  }

  const link = `/trade-in?${new URLSearchParams({ model, storage: size?.storage ?? '', condition })}`;
  return (
    <form method="post" class={short ? 'ti short' : 'ti'} onSubmit={submit} ref={form} noValidate>
      <div class="ti-ask">
        <Field label="Your iPhone" name="model" value={model} onChange={(e) => setModel((e.target as unknown as HTMLSelectElement).value)}>
          {models.map((m) => <option key={m}>{m}</option>)}
          {!short && <option>{OTHER}</option>}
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
        ) : (
          <div class="ti-pair">
            <Field label="Which model?" name="other" error={fields.model} required />
            <Field label="Storage" name="otherStorage" error={fields.storage} placeholder="128GB" required />
          </div>
        )}
        <fieldset>
          <legend class="label">Condition</legend>
          <div class="choices two">
            {conditions.map((c) => (
              <label class="choice" key={c.slug}><input type="radio" name="condition" checked={condition === c.slug} onChange={() => setCondition(c.slug)} /><span>{c.name}<small>{c.what}</small></span></label>
            ))}
          </div>
        </fieldset>
        {!short && (
          <fieldset>
            <legend class="label">Battery health</legend>
            <p class="hint">Settings, Battery, Battery Health</p>
            <div class="choices">
              {batteries.map((b) => (
                <label class="choice" key={b.slug}><input type="radio" name="battery" checked={battery === b.slug} onChange={() => setBattery(b.slug)} /><span>{b.name}</span></label>
              ))}
            </div>
          </fieldset>
        )}
        {!short && phones.length > 0 && (
          <Field label="What would you like for it? (optional)" name="wanted" value={wanted} onChange={(e) => setWanted((e.target as unknown as HTMLSelectElement).value)}>
            <option value="">I do not know yet</option>
            {phones.map((p) => <option key={label(p)} value={label(p)}>{label(p)}: {money(p.price)}</option>)}
          </Field>
        )}
      </div>

      <div class="ti-offer">
        {size ? (
          <>
            <p class="ti-label">Your {model} is worth about</p>
            <p class="ti-price num" aria-hidden="true">{money(low)}<span> to </span>{money(high)}</p>
            <p class="sr" aria-live="polite">{money(range.low)} to {money(range.high)}</p>
          </>
        ) : <p class="ti-price words">We will price it for you</p>}
        {next && (
          <div class="ti-next">
            <p>{label(next)}<span class="num">{money(next.price)}</span></p>
            {pay ? <p aria-live="polite">{pay.high === 0 ? 'Your phone covers it' : 'Left to pay, about'}{pay.high > 0 && <b class="num">{pay.low === pay.high ? money(pay.high) : `${money(pay.low)} to ${money(pay.high)}`}</b>}</p> : <p>We take off what your phone is worth.</p>}
            <a class="link" href={next.href}>See this phone</a>
          </div>
        )}
        <p class="ti-small">This is an estimate of today. The price depends on the glass, the battery and whether everything works, and we confirm it after we check the phone.</p>
        {short ? <a class="btn wide" href={link}>Continue with this phone</a> : (
          <>
            <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
            <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
            {message && <Note>{message}</Note>}
            <button class="btn wide" disabled={busy}>{busy ? 'Sending' : 'Ask for an offer'}</button>
          </>
        )}
      </div>
    </form>
  );
}
