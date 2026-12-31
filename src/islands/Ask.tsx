import { useLayoutEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { Field, need, Note, PhoneField, useKept, useSubmit, values, who } from './ui';
import './ask.css';

/** A question to the shop, written and sent like a message on an iPhone. */
export default function Ask() {
  const [mine, setMine] = useState<string | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  const sent = useKept(form, 'ask', ['name', 'phone', 'body']);
  // A link from the search or from an order brings its question along. What somebody typed already stays.
  useLayoutEffect(() => {
    const box = form.current?.querySelector<HTMLTextAreaElement>('[name=body]'), asked = new URLSearchParams(location.search), ref = asked.get('ref'), about = asked.get('about');
    if (box && !box.value) box.value = (about ?? (ref ? `About ${ref}: ` : '')).slice(0, 300);
  }, []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      need({ ...who(v), body: v.body.trim().length < 5 && 'Write your question.' });
      await send('messages', { name: v.name, phone: v.phone, body: v.body });
      sent();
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
            <PhoneField error={fields.phone} />
          </div>
          <Field label="Your question" name="body" area error={fields.body} required />
          {message && <Note>{message}</Note>}
          <button class="btn lime" disabled={busy}>{busy ? 'Sending' : 'Send question'}</button>
        </form>
      )}
    </div>
  );
}
