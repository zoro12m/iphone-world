import { useEffect, useMemo, useState } from 'preact/hooks';
import { myPhone, onPhone } from '~/client/phone';
import { send, submissionKey } from '~/client/send';
import { money } from '~/lib/money';
import { batteries, conditions, estimate } from '~/lib/trade-in';
import type { TradeInValue } from '~/lib/types';
import { Field, Note, useCount, useSubmit, values } from './ui';
import './trade-in.css';

interface Props {
  prices: TradeInValue[];
  /** The short version for the home page: estimate only, then a link to the full form. */
  short?: boolean;
}

const key = submissionKey('trade-in');
const OTHER = 'Another model';

export default function TradeIn({ prices, short = false }: Props) {
  const models = useMemo(() => [...new Set(prices.map((p) => p.model))], [prices]);
  const [model, setModel] = useState(models[0] ?? OTHER);
  const sizes = prices.filter((p) => p.model === model);
  const [storage, setStorage] = useState('');
  const size = sizes.find((s) => s.storage === storage) ?? sizes[0];
  const [condition, setCondition] = useState<string>('good');
  const [battery, setBattery] = useState('');
  const [sent, setSent] = useState<{ number: string } | null>(null);
  const { busy, message, fields, form, run } = useSubmit();

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent.
  useEffect(() => {
    const asked = new URLSearchParams(location.search);
    const know = (wanted: string) => { if (models.includes(wanted)) setModel(wanted); };
    know(asked.get('model') ?? myPhone());
    if (short) onPhone(() => know(myPhone()));
    if (asked.get('storage')) setStorage(asked.get('storage')!);
    if (conditions.some((c) => c.slug === asked.get('condition'))) setCondition(asked.get('condition')!);
  }, []);

  const range = size ? estimate(Number(size.value), condition, battery) : { low: 0, high: 0 };
  const low = useCount(range.low);
  const high = useCount(range.high);

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      const result = await send<{ number: string }>('trade-ins', {
        key: key.get(), model: size ? model : v.other, storage: size?.storage ?? v.otherStorage, condition, battery, name: v.name, phone: v.phone,
      });
      key.done();
      setSent(result);
    });
  };

  if (sent) {
    return (
      <div class="ti-done" role="status">
        <h2>We have your request</h2>
        <p>Your reference is <strong class="num">{sent.number}</strong>. We will contact you with an offer. The final price is agreed after we see the phone.</p>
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
      </div>

      <div class="ti-offer">
        {size ? (
          <>
            <p class="ti-label">Your {model} is worth about</p>
            <p class="ti-price num" aria-hidden="true">{money(low)}<span> to </span>{money(high)}</p>
            <p class="sr" aria-live="polite">{money(range.low)} to {money(range.high)}</p>
          </>
        ) : <p class="ti-price words">We will price it for you</p>}
        <p class="ti-small">This is an estimate. We confirm the price after we check the phone.</p>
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
