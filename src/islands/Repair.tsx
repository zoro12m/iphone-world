import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { accessToken, type AuthConfig } from '~/client/auth';
import { myPhone } from '~/client/phone';
import { send, submissionKey } from '~/client/send';
import { icons } from '~/config/icons';
import { lastVisitDay, repairModels, repairName, repairs, visitTimes } from '~/config/services';
import type { Shop } from '~/config/shop';
import { noVisit } from '~/lib/hours';
import { money } from '~/lib/money';
import type { Term } from '~/lib/terms';
import { brokenValue } from '~/lib/trade-in';
import type { RepairPrice, TradeInValue } from '~/lib/types';
import { keepRef } from '~/client/mine';
import { Field, need, niceDate, Note, PhoneField, useCount, useKept, useSubmit, values, who } from './ui';
import './repair.css';

const key = submissionKey('repair');
interface Booked { number: string; estimate: number | null }

interface Props { prices: RepairPrice[]; values: TradeInValue[]; terms: Term[]; auth: AuthConfig | null; /** When the shop is open, and its days off. */ open: Pick<Shop, 'hours' | 'daysOff'> }

export default function Repair({ prices, values: tradeIn, terms, auth, open }: Props) {
  const [model, setModel] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [booked, setBooked] = useState<Booked | null>(null);
  const { busy, message, fields, form, run } = useSubmit();

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent. But before anybody can
  // choose something: `useEffect` comes after the next picture, and would put the remembered one over their choice.
  useLayoutEffect(() => {
    const params = new URLSearchParams(location.search);
    const asked = params.get('fix'), phone = params.get('model') ?? myPhone();
    if (repairs.some((r) => r.slug === asked)) setPicked([asked!]);
    if (phone && repairModels.includes(phone)) setModel(phone);
  }, []);

  const byService = useMemo(() => new Map(prices.filter((p) => p.model === model).map((p) => [p.service, p])), [prices, model]);
  const known = picked.length > 0 && picked.every((s) => byService.has(s));
  const total = known ? picked.reduce((n, s) => n + Number(byService.get(s)!.price), 0) : 0;
  const minutes = known ? picked.reduce((n, s) => n + (byService.get(s)!.minutes ?? 0), 0) : 0;
  const shown = useCount(total);
  // Repair it or replace it: what the broken phone is worth, next to what the repair costs.
  const worth = useMemo(() => brokenValue(tradeIn, model), [tradeIn, model]);
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

  // Said as soon as the day is chosen, not after the form was sent.
  const shut = date ? noVisit(open, date) : null;

  const sent = useKept(form, 'repair', ['name', 'phone', 'details']);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      need({ model: !model && 'Choose your model.', services: !picked.length && 'Choose what needs fixing.', date: shut ?? false, ...who(v) });
      const result = await send<Booked>('repairs', { key: key.get(), name: v.name, phone: v.phone, model, services: picked, details: v.details, date, time }, await accessToken(auth));
      key.done();
      sent();
      keepRef(result.number);
      setBooked(result);
      requestAnimationFrame(() => document.querySelector('.ticket')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    });
  };

  const ticket = (
    <div class="ticket" data-booked={Boolean(booked)}>
      <p class="ticket-top"><span>Repair ticket</span><span class="num">{booked?.number ?? 'Not sent yet'}</span></p>
      <p class="ticket-model">{model || 'Your iPhone'}</p>
      <ul>
        {picked.length ? picked.map((s) => <li key={s}><span>{repairName(s)}</span><span class="num">{byService.has(s) ? money(Number(byService.get(s)!.price)) : 'After a check'}</span></li>) : <li><span>Choose what needs fixing</span></li>}
      </ul>
      <p class="ticket-when">{date ? niceDate(date) : 'Any day'}{time ? `, ${time.toLowerCase()}` : ''}</p>
      <p class="ticket-total"><span>{known ? 'Estimate' : 'Price'}</span><strong class="num">{known ? money(shown) : 'After a check'}</strong></p>
      <p class="ticket-note">{minutes ? `About ${minutes} minutes of work, if we have the part. ` : ''}We confirm the price before we start.</p>
      <span class="stamp" aria-hidden="true">Requested</span>
    </div>
  );

  if (booked) {
    return (
      <div class="rp done">
        <div role="status">
          <h2>We have your request</h2>
          <p>{date ? `You asked for ${niceDate(date)}${time ? `, ${time.toLowerCase()}` : ''}. ` : ''}Your visit is not fixed yet: we call you to confirm the day. Keep the reference <strong class="num">{booked.number}</strong>, and back the phone up first if it still turns on.</p>
          <a class="btn lime" href={`/track?ref=${booked.number}`}>Follow this repair</a>
        </div>
        {ticket}
      </div>
    );
  }

  return (
    <form method="post" class="rp" onSubmit={submit} ref={form} noValidate>
      <div class="rp-steps">
        <Field label="Which phone is it?" name="model" value={model} error={fields.model} onChange={(e) => setModel((e.target as unknown as HTMLSelectElement).value)} required>
          <option value="">Choose your model</option>
          {repairModels.map((m) => <option key={m}>{m}</option>)}
        </Field>
        <fieldset>
          <legend class="label">What is wrong with it?</legend>
          <div class="fixes">
            {repairs.map((r) => {
              const price = byService.get(r.slug);
              return (
                <label class="choice" key={r.slug}>
                  <input type="checkbox" name="service" checked={picked.includes(r.slug)} aria-invalid={fields.services ? 'true' : undefined} onChange={(e) => setPicked((now) => ((e.target as HTMLInputElement).checked ? [...now.filter((s) => s !== r.slug), r.slug] : now.filter((s) => s !== r.slug)))} />
                  <span><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[r.slug] }} /><b>{r.name}{price && <em class="num">{money(Number(price.price))}</em>}</b><small>{r.what}</small></span>
                </label>
              );
            })}
          </div>
          {fields.services && <p class="error">{fields.services}</p>}
        </fieldset>
        <Field label="Anything else we should know? (optional)" name="details" area placeholder="It fell yesterday and the top half stopped responding." error={fields.details} />
        <div class="rp-pair">
          <Field label="Day you would like (optional)" hint="We call you to confirm it." name="date" type="date" min={today} max={lastVisitDay()} value={date} error={shut ?? fields.date} onInput={(e) => setDate((e.target as HTMLInputElement).value)} />
          <fieldset>
            <legend class="label">Time of day</legend>
            <div class="choices">{visitTimes.map((t) => <label class="choice" key={t}><input type="radio" name="time" checked={time === t} onChange={() => setTime(t)} /><span>{t}</span></label>)}</div>
          </fieldset>
        </div>
        <div class="rp-pair">
          <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
          <PhoneField error={fields.phone} />
        </div>
        {message && <Note>{message}</Note>}
        <button class="btn lime" disabled={busy}>{busy ? 'Sending' : 'Ask for this repair'}</button>
      </div>
      <aside>
        {ticket}
        {worth && picked.length > 0 && (
          <div class="rp-or">
            <h3>Repair it, or put it towards another one?</h3>
            <p>A broken {model} is worth about <b class="num">{worth.low === worth.high ? money(worth.high) : `${money(worth.low)} to ${money(worth.high)}`}</b> with us, before we check it.</p>
            <a class="link" href={`/trade-in?${new URLSearchParams({ model, condition: 'broken' })}`}>See what you would pay for another iPhone</a>
          </div>
        )}
        {terms.map((t) => <div class="rp-or" key={t.name}><h3>{t.name}</h3>{t.text.map((line) => <p key={line}>{line}</p>)}</div>)}
      </aside>
    </form>
  );
}
