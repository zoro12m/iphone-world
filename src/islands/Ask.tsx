import { useLayoutEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { openFrom, type OpenFacts } from '~/lib/hours';
import { topicsOfMessages } from '~/config/services';
import { Field, need, Note, PhoneField, useKept, useSubmit, values, who } from './ui';
import './ask.css';

/** A question to the shop, written and sent like a message on an iPhone. */
/** `open`: the opening hours, when the shop typed them (`openFacts`). While it is closed, the answer says when somebody is there again. */
export default function Ask({ open }: { open: string | null }) {
  const [mine, setMine] = useState<string | null>(null);
  const [topic, setTopic] = useState(''), [ref, setRef] = useState('');
  const { busy, message, fields, form, run } = useSubmit();
  const sent = useKept(form, 'ask', ['name', 'phone', 'body']);
  // A link from the search or from an order brings its question along. What somebody typed already stays.
  useLayoutEffect(() => {
    const box = form.current?.querySelector<HTMLTextAreaElement>('[name=body]'), asked = new URLSearchParams(location.search), ref = asked.get('ref'), about = asked.get('about');
    if (box && !box.value) box.value = (about ?? '').slice(0, 300);
    if (ref) { setTopic('an order or a repair'); setRef(ref.slice(0, 20)); }
  }, []);
  const next = mine && open ? openFrom(JSON.parse(open) as OpenFacts).next : undefined;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement);
    void run(async () => {
      need({ ...who(v), body: v.body.trim().length < 5 && 'Write your question.' });
      await send('messages', { name: v.name, phone: v.phone, body: v.body, topic, ref: v.ref ?? '' });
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
          <p class="bubble them late">We have your question. {next ? `We are closed now and answer ${next}, on the number you gave us.` : 'We will reply on the number you gave us.'}</p>
        </div>
      ) : (
        <form method="post" ref={form} onSubmit={submit} noValidate>
          <div class="chat-pair">
            <Field label="Your name" name="name" autocomplete="name" error={fields.name} required />
            <PhoneField error={fields.phone} />
          </div>
          <div class="chat-pair">
            <Field label="What is it about?" name="topic" value={topic} onChange={(e) => setTopic((e.target as unknown as HTMLSelectElement).value)}>
              <option value="">Something else</option>{topicsOfMessages.map((t) => <option key={t} value={t}>{t.replace(/^an? /, '').replace(/^./, (c) => c.toUpperCase())}</option>)}
            </Field>
            {topic === 'an order or a repair' && <Field label="Its reference (optional)" name="ref" value={ref} onInput={(e) => setRef((e.target as HTMLInputElement).value)} placeholder="IW-7K2MQX" autocomplete="off" autocapitalize="characters" spellcheck={false} error={fields.ref} />}
          </div>
          <Field label="Your question" name="body" area error={fields.body} required />
          {message && <Note>{message}</Note>}
          <button class="btn lime" disabled={busy}>{busy ? 'Sending' : 'Send question'}</button>
        </form>
      )}
    </div>
  );
}
