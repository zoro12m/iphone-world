import { useEffect, useState } from 'preact/hooks';
import { own } from '~/lib/bidi';
import type { Feast } from '~/lib/feasts';
import { phoneKey } from '~/lib/phone';
import { attempt, say, sure, touched, when } from './desk-parts';
import { linkTo, type Customer, type DeskData, type Part } from './desk-types';
import { Field, Ico, niceDate, Note, useSubmit, values } from './ui';

/** One line for everybody who opens the desk, like "The driver comes at four today". */
export function TeamNote({ data, save }: Part) {
  const [open, setOpen] = useState(false), { busy, message, fields, form, run } = useSubmit(), { note } = data.house;
  const put = (text: string, done: string) => save({ type: 'team_note', text }).then(() => { setOpen(false); say(done); });
  const submit = (e: SubmitEvent) => { e.preventDefault(); const { text } = values(form.current!); void run(() => put(text.trim(), text.trim() ? 'Everybody sees it' : 'The note is gone')); };
  if (open) return (
    <form method="post" class="dk-nudge dk-jot" ref={form} noValidate onSubmit={submit} onInput={touched}>
      <Field label="A note for everybody here" name="text" maxLength={200} defaultValue={note?.text} placeholder="The driver comes at four today" error={fields.text} />
      <p class="dk-links"><button class="btn small" disabled={busy}>{busy ? 'Saving' : 'Show it'}</button><button class="link" type="button" onClick={() => setOpen(false)}>Cancel</button></p>
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
    </form>
  );
  if (!note) return <p class="dk-links dk-jot-first"><button class="link" type="button" onClick={() => setOpen(true)}>Leave a note for the team</button></p>;
  return <p class="dk-nudge dk-told"><Ico name="chat" size={20} /><span><b>{own(note.text)}</b><small>{[note.by && own(note.by), note.at && when(note.at)].filter(Boolean).join(', ')}</small></span>
    <span class="dk-links"><button class="link" type="button" onClick={() => setOpen(true)}>Change</button><button class="link" type="button" onClick={() => attempt(() => put('', 'The note is gone'))}>Done</button></span></p>;
}

const SEEN = 'dk-feast';
/** A feast two weeks ahead, in time for an offer or a line at the top. */
export function FeastAhead({ feast }: { feast: Feast }) {
  const key = `${feast.name} ${feast.on}`, [gone, setGone] = useState(false);
  useEffect(() => { try { setGone(localStorage.getItem(SEEN) === key); } catch { /* It says so again. */ } }, [key]);
  if (gone) return null;
  const hide = () => { try { localStorage.setItem(SEEN, key); } catch { /* Until the page closes. */ } setGone(true); };
  return <p class="dk-nudge"><Ico name="gift" size={20} /><span>{feast.name} is {feast.about ? 'around' : 'on'} {niceDate(feast.on)}. Time for an offer, or a line at the top of the site.</span><span class="dk-links"><a class="link" href={linkTo('Website')}>Open Website</a><button class="link" type="button" onClick={hide}>Not now</button></span></p>;
}

const common = ['Pays by Whish', 'Buys often', 'Has a shop', 'Call, not chat', 'Call first'];
/** What the team should know about a customer. It never leaves the desk. */
export function AboutCustomer({ person: c, data, save, onDone }: Part & { person: Customer; onDone(): void }) {
  const owner = data.staff.role === 'owner';
  const [tags, setTags] = useState(c.tags), [word, setWord] = useState(''), { busy, message, fields, form, run } = useSubmit();
  const add = (t: string) => { const tag = t.trim(); if (tag && !tags.includes(tag) && tags.length < 6) { setTags([...tags, tag]); form.current?.setAttribute('data-dirty', ''); } setWord(''); };
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const { note } = values(form.current!), all = word.trim() && !tags.includes(word.trim()) ? [...tags, word.trim()] : tags;
    void run(async () => { await save({ type: 'customer_note', phone: c.phone, note, tags: all.slice(0, 6) }); say('It is saved'); onDone(); });
  };
  const forget = () => sure({ title: `Forget ${own(c.name)}?`, text: 'Their name, number, address, notes and messages go away for good. What was sold, for how much and when stays for your books. Older copies of the shop forget them within three months. Do this only when they ask for it.', yes: 'Forget them', no: 'Go back' },
    async () => { await save({ type: 'customer_erase', phone: c.phone }); onDone(); }, 'The shop has forgotten them');
  return (
    <form method="post" class="dk-form dk-account" ref={form} noValidate onSubmit={submit} onInput={touched}>
      <div class="dk-wide"><Field area label="Note" name="note" maxLength={1000} defaultValue={c.note} hint="Only for the team. It shows next to their orders and repairs too." error={fields.note} /></div>
      <div class="dk-wide dk-tags"><span class="label">Tags</span>
        <p>{tags.map((t) => <button key={t} type="button" aria-label={`Take out ${t}`} onClick={() => { setTags(tags.filter((x) => x !== t)); form.current?.setAttribute('data-dirty', ''); }}>{own(t)}<Ico name="close" size={14} /></button>)}
          {common.filter((t) => !tags.includes(t)).slice(0, Math.max(0, 6 - tags.length)).map((t) => <button key={t} type="button" data-more onClick={() => add(t)}><Ico name="plus" size={14} />{t}</button>)}</p>
        {tags.length < 6 && <label class="field"><span class="sr">Another tag</span><input value={word} maxLength={30} placeholder="Another one" onInput={(e) => setWord((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(word); } }} /></label>}
      </div>
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save'}</button><button class="btn quiet" type="button" onClick={onDone}>Cancel</button>{owner && <button class="link" type="button" onClick={forget}>Forget this customer</button>}</p>
    </form>
  );
}

/** The same note, where somebody works on an order, a repair or a trade-in. */
export function KnownAs({ phone, data }: { phone: string; data: DeskData }) {
  const key = phoneKey(phone), n = key ? data.notes.find((x) => x.phone_key === key) : undefined;
  return <p class="dk-known-as dk-screen">{n && <>{n.tags.map((t) => <b key={t}>{own(t)}</b>)}{n.note && <span>{own(n.note)}</span>}</>}<a class="link" href={linkTo('Customers', phone)}>{n ? 'Change the note' : 'Add a note about them'}</a></p>;
}
