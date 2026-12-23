import { useState } from 'preact/hooks';
import { send } from '~/client/send';
import { Field, Note, useSubmit, values } from './ui';
import './ask.css';

/** A question to the shop, written and sent like a message on an iPhone. */
export default function Ask() {
  const [mine, setMine] = useState<string | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      await send('messages', { name: v.name, phone: v.phone, body: v.body });
      setMine(v.body);
    });
  };
  return (
    <div class="chat">
      <p class="bubble them">What do you need help with?</p>
      {mine ? (
        <div role="status">
          <p class="bubble me">{mine}</p>
          <p class="sent">Sent</p>
          <p class="bubble them late">We have your question. We will reply on the number you gave us.</p>
        </div>
      ) : (
        <form method="post" ref={form} onSubmit={submit} noValidate>
          <div class="chat-pair">
            <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
            <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
          </div>
          <Field label="Your question" name="body" area error={fields.body} required />
          {message && <Note>{message}</Note>}
          <button class="btn lime" disabled={busy}>{busy ? 'Sending' : 'Send question'}</button>
        </form>
      )}
    </div>
  );
}
