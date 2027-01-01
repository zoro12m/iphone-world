import { useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { iphones } from '~/lib/fit';
import { phoneProblem } from '~/lib/phone';
import { Field, need, Note, PhoneField, useSubmit, values } from './ui';
import './wish.css';

/** For a pre-owned iPhone that is not here today: which one, for how much at most, and a number. Staff write when one comes in. */
export default function Wish({ model = '' }: { model?: string }) {
  const [done, setDone] = useState<string | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  if (done !== null) return <p class="notice good" role="status">Saved. We will message you when a pre-owned {done || 'iPhone'} comes in.</p>;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      need({ phone: phoneProblem(v.phone) });
      const most = v.most.trim() ? Number(v.most) : null;
      if (most !== null && !(most > 0)) throw new SendError('Enter a number.', 'check_fields', { most: 'Enter a number.' });
      await send('wishes', { kind: 'used', phone: v.phone, model: v.model, most });
      setDone(v.model);
    });
  };
  return (
    <form method="post" class="wish-form" ref={form} noValidate onSubmit={submit}>
      <div><h2>Did not find yours?</h2><p>Tell us which pre-owned iPhone you want. We message you when one comes in.</p></div>
      <div class="wish-row">
        <Field label="Which iPhone" name="model" defaultValue={model} error={fields.model}><option value="">Any iPhone</option>{iphones.map((m) => <option key={m}>{m}</option>)}</Field>
        <Field label="The most you want to pay, in $" name="most" type="number" min="1" step="any" inputMode="decimal" placeholder="Any price" error={fields.most} />
        <PhoneField error={fields.phone} />
      </div>
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <button class="btn" disabled={busy}>{busy ? 'Saving' : 'Tell me when one comes in'}</button>
    </form>
  );
}
