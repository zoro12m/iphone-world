import { useEffect, useMemo, useState } from 'preact/hooks';
import { accessToken, type AuthConfig } from '~/client/auth';
import { myPhone } from '~/client/phone';
import { send, submissionKey } from '~/client/send';
import { icons } from '~/config/icons';
import { repairModels, repairName, repairs, visitTimes } from '~/config/services';
import { money } from '~/lib/money';
import type { RepairPrice } from '~/lib/types';
import { Field, niceDate, Note, useCount, useSubmit, values } from './ui';
import './repair.css';

const key = submissionKey('repair');
interface Booked { number: string; estimate: number | null }

export default function Repair({ prices, auth }: { prices: RepairPrice[]; auth: AuthConfig | null }) {
  const [model, setModel] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [booked, setBooked] = useState<Booked | null>(null);
  const { busy, message, fields, form, run } = useSubmit();

  // Read the link and the remembered iPhone after the first render, so it matches what the server sent.
  useEffect(() => {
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
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const result = await send<Booked>('repairs', { key: key.get(), name: v.name, phone: v.phone, model, services: picked, details: v.details, date, time }, await accessToken(auth));
      key.done();
      setBooked(result);
      requestAnimationFrame(() => document.querySelector('.ticket')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    });
  };

  const ticket = (
    <div class="ticket" data-booked={Boolean(booked)}>
      <p class="ticket-top"><span>Repair ticket</span><span class="num">{booked?.number ?? 'Not booked yet'}</span></p>
      <p class="ticket-model">{model || 'Your iPhone'}</p>
      <ul>
        {picked.length ? picked.map((s) => <li key={s}><span>{repairName(s)}</span><span class="num">{byService.has(s) ? money(Number(byService.get(s)!.price)) : 'After a check'}</span></li>) : <li><span>Choose what needs fixing</span></li>}
      </ul>
      <p class="ticket-when">{date ? niceDate(date) : 'Any day'}{time ? `, ${time.toLowerCase()}` : ''}</p>
      <p class="ticket-total"><span>{known ? 'Estimate' : 'Price'}</span><strong class="num">{known ? money(shown) : 'After a check'}</strong></p>
      <p class="ticket-note">{minutes ? `About ${minutes} minutes of work. ` : ''}We confirm the price before we start.</p>
      <span class="stamp" aria-hidden="true">Booked</span>
    </div>
  );

  if (booked) {
    return (
      <div class="rp done">
        <div role="status">
          <h2>Your repair is booked</h2>
          <p>Bring the phone and the reference <strong class="num">{booked.number}</strong>. Back it up first if it still turns on.</p>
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
                  <input type="checkbox" name="service" checked={picked.includes(r.slug)} aria-invalid={fields.services ? 'true' : undefined} onChange={(e) => setPicked((now) => ((e.target as HTMLInputElement).checked ? [...now, r.slug] : now.filter((s) => s !== r.slug)))} />
                  <span><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[r.slug] }} /><b>{r.name}{price && <em class="num">{money(Number(price.price))}</em>}</b><small>{r.what}</small></span>
                </label>
              );
            })}
          </div>
          {fields.services && <p class="error">{fields.services}</p>}
        </fieldset>
        <Field label="Anything else we should know? (optional)" name="details" area placeholder="It fell yesterday and the top half stopped responding." error={fields.details} />
        <div class="rp-pair">
          <Field label="Day (optional)" name="date" type="date" min={today} value={date} error={fields.date} onInput={(e) => setDate((e.target as HTMLInputElement).value)} />
          <fieldset>
            <legend class="label">Time of day</legend>
            <div class="choices">{visitTimes.map((t) => <label class="choice" key={t}><input type="radio" name="time" checked={time === t} onChange={() => setTime(t)} /><span>{t}</span></label>)}</div>
          </fieldset>
        </div>
        <div class="rp-pair">
          <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
          <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
        </div>
        {message && <Note>{message}</Note>}
        <button class="btn lime" disabled={busy}>{busy ? 'Booking' : 'Book this repair'}</button>
      </div>
      <aside>{ticket}</aside>
    </form>
  );
}
