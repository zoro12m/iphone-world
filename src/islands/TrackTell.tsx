import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { myDetails } from '~/client/mine';
import { send } from '~/client/send';
import { phoneProblem } from '~/lib/phone';
import type { Found } from './Track';
import { Field, Ico, need, Note, PhoneField, useSubmit, values } from './ui';

export type Asked = { number: string; phone: string | null; key: string | null };
interface Telling { found: Found; asked: Asked; onSaid(f: Found): void }

/** One line that opens a small form, so the page stays calm for everybody who only looks. */
function Opens({ line, title, children }: { line: string; title: string; children(close: () => void): ComponentChildren }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLElement>(null);
  useEffect(() => { if (open) box.current?.querySelector<HTMLElement>('input, textarea')?.focus(); }, [open]);
  if (!open) return <p><button class="link" type="button" onClick={() => setOpen(true)}>{line}</button></p>;
  return <section class="tr-tell" ref={box} aria-label={title}><h3>{title}</h3>{children(() => setOpen(false))}</section>;
}

/** Another address or another time, as long as it has not left the shop. The old address is not shown: whoever has the link could read it. */
export function ChangeIt({ found: f, asked, onSaid }: Telling) {
  const { busy, message, fields, form, run } = useSubmit();
  if (f.kind !== 'order' || !['pending', 'confirmed'].includes(f.status)) return null;
  const pickup = f.payment_method === 'pickup', missed = f.history.at(-1)?.status === 'not_home';
  const submit = (close: () => void) => (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      need({ best_time: !Object.values(v).some((x) => x.trim()) && 'Write what has changed.', address: Boolean(v.address?.trim()) && v.address.trim().length < 5 && 'Enter the street and building.', second_phone: Boolean(v.second_phone?.trim()) && phoneProblem(v.second_phone) });
      const now = await send<Found>('tell', { ...asked, what: 'change', ...v });
      close();
      onSaid(now);
    });
  };
  return (
    <Opens line={missed ? 'Choose another time' : pickup ? 'Tell us when you come' : 'Change the address or the time'} title={pickup ? 'When will you come?' : 'What has changed?'}>{(close) => (
      <form method="post" ref={form} noValidate onSubmit={submit(close)}>
        <Field label={pickup ? 'Day and time' : 'A good time for you'} name="best_time" maxLength={80} placeholder="Tomorrow after 5" defaultValue={f.best_time ?? ''} error={fields.best_time} />
        {!pickup && <><Field label="Town or city" name="city" maxLength={80} autocomplete="address-level2" error={fields.city} />
          <Field label="Street, building and floor" name="address" maxLength={300} autocomplete="street-address" hint="Leave it empty to keep the one we have. Another delivery area can cost more, so we call you then." error={fields.address} /></>}
        <PhoneField label="Another number" name="second_phone" required={false} autocomplete="off" error={fields.second_phone} />
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <p class="row"><button class="btn" disabled={busy}>{busy ? 'Sending' : 'Send it'}</button><button class="btn quiet" type="button" onClick={close}>Keep it as it is</button></p>
      </form>
    )}</Opens>
  );
}

/** From 1 to 3, as the database keeps it. The faces are drawn, so they look the same on every phone. */
const faces: [number, string, string][] = [[1, 'Not good', 'M8 16.500c1-1.500 2.400-2.200 4-2.200s3 .7 4 2.200'], [2, 'All right', 'M8 15.500h8'], [3, 'Very good', 'M7.500 14c1.200 2 2.700 3 4.500 3s3.300-1 4.500-3']];

/** How it was. One tap is enough. Words, and the yes to show them on the site, come after that and only from whoever wants to. */
export function HowWasIt({ found: f, asked, onSaid, review }: Telling & { review: string | null }) {
  const [said, setSaid] = useState<number | null>(f.rating ?? null), [done, setDone] = useState(false), [show, setShow] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  if (!['delivered', 'collected'].includes(f.status) || (f.rating && !said)) return null;
  const rated = Boolean(f.rating) && said === f.rating && !done;
  const tap = (rating: number) => run(async () => { await send<Found>('tell', { ...asked, what: 'rate', rating }); setSaid(rating); });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      need({ said: !v.said.trim() && 'Write a few words first.', name: show && v.name.trim().length < 2 && 'Write your first name.' });
      onSaid(await send<Found>('tell', { ...asked, what: 'rate', rating: said, said: v.said, name: show ? v.name : '' }));
      setDone(true);
    });
  };
  // Somebody who said it on another day only finds the way to Google here.
  if (rated && !review) return null;
  return (
    <section class="tr-tell tr-rate" aria-label="How was it?">
      {said === null ? <>
        <h3>How was it?</h3>
        <div class="tr-faces">{faces.map(([n, name, mouth]) => <button key={n} type="button" disabled={busy} onClick={() => void tap(n)}><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d={mouth} /><path d="M8.800 9.500v.01M15.200 9.500v.01" stroke-width="2.600" /></svg>{name}</button>)}</div>
        {message && <Note>{message}</Note>}
      </> : <>
        <h3 aria-live="polite">{done ? 'Thank you. We read every word.' : said === 1 ? 'We are sorry. What went wrong?' : rated ? 'Thank you for telling us how it was.' : said === 2 ? 'Thank you. What could be better?' : 'Thank you. What did you like?'}</h3>
        {!done && !rated && <form method="post" ref={form} noValidate onSubmit={submit}>
          <Field area label="In your own words (optional)" name="said" maxLength={600} error={fields.said} />
          {said === 3 && <label class="co-keep"><input type="checkbox" checked={show} onChange={(e) => setShow((e.target as HTMLInputElement).checked)} /><span>You may show this on your website with my first name</span></label>}
          {show && <Field label="Your first name" name="name" maxLength={60} autocomplete="given-name" defaultValue={myDetails()?.name.split(' ')[0]} error={fields.name} />}
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <p class="row"><button class="btn" disabled={busy}>{busy ? 'Sending' : 'Send it'}</button></p>
        </form>}
        {said === 3 && review && <p><a class="link" href={review} target="_blank" rel="noopener">Write a review on Google</a></p>}
      </>}
    </section>
  );
}

/** Something is wrong with it: a message that says by itself which order it is about. */
export function NotRight({ found: f, asked, onSaid }: Telling) {
  const { busy, message, fields, form, run } = useSubmit(), [sent, setSent] = useState(false);
  if (!['delivered', 'collected', 'completed'].includes(f.status)) return null;
  if (sent) return <p role="status"><Ico name="check" size={20} /> We have your message and call you about it.</p>;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      need({ said: v.said.trim().length < 5 && 'Write a few words more, so we know what is wrong.' });
      onSaid(await send<Found>('tell', { ...asked, what: 'problem', said: v.said }));
      setSent(true);
    });
  };
  return (
    <Opens line="Something is not right with it" title="What is not right?">{(close) => (
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <Field area label="What happened, and since when" name="said" maxLength={600} error={fields.said} />
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <p class="row"><button class="btn" disabled={busy}>{busy ? 'Sending' : 'Send it'}</button><button class="btn quiet" type="button" onClick={close}>Close</button></p>
      </form>
    )}</Opens>
  );
}

