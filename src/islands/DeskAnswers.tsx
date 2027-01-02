import { useState } from 'preact/hooks';
import { ANSWER, MOST_ABOUT, MOST_ANSWERS, MOST_HOME, QUESTION, suggested, topics, type Answer, type Topic } from '~/lib/answers';
import { prepare, upload } from '~/client/photos';
import { small } from '~/lib/photo-size';
import { ask, Boxes, say, touched } from './desk-parts';
import type { Part } from './desk-types';
import { Keep, Moves, moveTo, useDraft } from './DeskHome';
import { Field, Ico, Note, useSubmit, values } from './ui';

const nameOfTopic = (t: Topic) => topics.find((x) => x.slug === t)!.name;
type Draft = Pick<Answer, 'id' | 'topic' | 'q'> & Partial<Answer>;

/** What customers ask, and what the shop says. The questions are suggestions: nothing stands on the site until the owner wrote an answer. */
export function Answers({ list, save }: { list: Answer[]; save: Part['save'] }) {
  const [open, setOpen] = useState<string | null>(null), [topic, setTopic] = useState<Topic>('payment');
  const { busy, message, run } = useSubmit();
  const keep = (answers: Answer[], said: string) => run(async () => { await save({ type: 'answers', answers }); setOpen((now) => (now === open ? null : now)); say(said); });
  const have = new Map(list.map((x) => [x.id, x])), here = list.filter((x) => x.topic === topic), open_ = suggested.filter((s) => s.topic === topic && !have.has(s.id));
  const put = (one: Answer) => keep(have.has(one.id) ? list.map((x) => (x.id === one.id ? one : x)) : [...list, one], 'The answer is on the site');
  const drop = (x: Answer) => void ask({ title: 'Take this answer off the site?', text: x.q, yes: 'Take it off' }).then((yes) => { if (yes) void keep(list.filter((y) => y.id !== x.id), 'The answer is gone'); });
  const own: Draft = { id: `own-${Date.now().toString(36)}`, topic, q: '' };
  const form = (one: Draft, hint?: string) => <AnswerForm key={one.id} one={one} hint={hint} busy={busy} atHome={list.filter((x) => x.home && x.id !== one.id).length} onSave={put} onCancel={() => setOpen(null)} onRemove={have.has(one.id) ? () => drop(have.get(one.id)!) : undefined} />;
  return (
    <section><h2>Questions and answers</h2><p>People ask these before they buy. Write your answer and it stands on the help page, on the page it belongs to, and in the search. Without an answer a question stays here.</p>
      <div class="choices dk-wrap" role="group" aria-label="Topic">{topics.map((t) => { const n = list.filter((x) => x.topic === t.slug).length; return <label class="choice" key={t.slug}><input type="radio" name="topic" checked={topic === t.slug} onChange={() => { setTopic(t.slug); setOpen(null); }} /><span>{t.name}{n > 0 && ` ${n}`}</span></label>; })}</div>
      {message && <Note>{message}</Note>}
      {here.length > 0 && <ul class="dk-team">{here.map((x, i) => (
        <li key={x.id}><div><p><b>{x.q}</b>{x.home && <small>Also on the home page</small>}</p><p>{x.a}</p>
          <button class="btn small quiet" type="button" aria-expanded={open === x.id} aria-label={`Change the answer to ${x.q}`} onClick={() => setOpen(open === x.id ? null : x.id)}>{open === x.id ? 'Close' : 'Change'}</button></div>
          {open === x.id && form(x, suggested.find((s) => s.id === x.id)?.hint)}
          {open === x.id && here.length > 1 && i > 0 && <p><button class="link" type="button" disabled={busy} onClick={() => { const at = list.indexOf(x), to = list.indexOf(here[i - 1]); void keep(moveTo(list, at, to), 'The order is saved'); }}>Put it one higher</button></p>}</li>
      ))}</ul>}
      {open_.length > 0 && <><h3 class="dk-sub">{here.length ? 'Not answered yet' : 'What people ask about this'}</h3><ul class="dk-team">{open_.map((s) => (
        <li key={s.id}><div><p><b>{s.q}</b><small>{s.hint}</small></p><button class="btn small" type="button" aria-expanded={open === s.id} aria-label={`Answer ${s.q}`} onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'Close' : 'Answer'}</button></div>{open === s.id && form(s, s.hint)}</li>
      ))}</ul></>}
      {open?.startsWith('own-') && !have.has(open) ? form({ ...own, id: open }) : list.length < MOST_ANSWERS ? <p><button class="btn quiet" type="button" onClick={() => setOpen(own.id)}><Ico name="plus" size={20} />Write another question</button></p> : <p class="soft">The site has room for {MOST_ANSWERS} answers.</p>}
    </section>
  );
}

function AnswerForm({ one, hint, busy, atHome, onSave, onCancel, onRemove }: { one: Draft; hint?: string; busy: boolean; atHome: number; onSave(x: Answer): void; onCancel(): void; onRemove?(): void }) {
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement), missing: Record<string, string> = {};
    if (v.q.trim().length < 5) missing.q = 'Write the question.';
    if (v.a.trim().length < 2) missing.a = 'Write the answer.';
    setWrong(missing);
    if (!Object.keys(missing).length) onSave({ id: one.id, topic: one.topic, q: v.q.trim(), a: v.a.trim(), home: v.home === 'on' });
  };
  return (
    <form method="post" class="dk-form dk-account" noValidate onSubmit={submit} onInput={touched}>
      <div class="dk-wide"><Field label="Question" name="q" maxLength={QUESTION} defaultValue={one.q} error={wrong.q} /></div>
      <div class="dk-wide"><Field area label="Your answer" name="a" maxLength={ANSWER} hint={hint ?? 'Only what you really do. One or two sentences are enough.'} defaultValue={one.a} error={wrong.a} /></div>
      <label class="dk-check dk-wide"><input type="checkbox" name="home" defaultChecked={one.home} disabled={!one.home && atHome >= MOST_HOME} />Show it on the home page too{atHome >= MOST_HOME && !one.home && ` (${MOST_HOME} are there already)`}</label>
      <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : `Save: ${nameOfTopic(one.topic)}`}</button><button class="btn quiet" type="button" onClick={onCancel}>Cancel</button>{onRemove && <button class="link" type="button" disabled={busy} onClick={onRemove}>Take it off the site</button>}</p>
    </form>
  );
}

/** The story of the shop, who works there, and photos of the place. */
export function About({ data, save }: Part) {
  const s = data.settings;
  return (
    <section><h2>About the shop</h2><p>Somebody who never bought from you reads this first. Write since when you are there, who you are and what you care about. Without a text there is no such page.</p>
      <Boxes save={save} button="Save the text">{(fields) => <>
        <div class="dk-wide"><Field area label="Your story" name="aboutEn" maxLength={2000} hint="A few short lines. Each line becomes a paragraph." defaultValue={s.aboutEn} error={fields.aboutEn} /></div>
        <div class="dk-wide"><Field area label="Who works here (optional)" name="aboutTeam" maxLength={600} hint="One person on each line, like: Sami, repairs. Ask them first." defaultValue={s.aboutTeam} error={fields.aboutTeam} /></div>
      </>}</Boxes>
      <AboutPhotos {...{ data, save }} />
    </section>
  );
}

/** Photos of the place itself. They keep their background: here it is what people want to see. */
function AboutPhotos({ data, save }: Part) {
  const { now, setNow, changed, undo } = useDraft(data.settings.aboutPhotos), [doing, setDoing] = useState(false), [note, setNote] = useState<string | null>(null);
  const { busy, message, run } = useSubmit();
  const add = (file?: File) => file && void run(async () => { setDoing(true); setNote(null); try { const shot = await prepare(file, { studio: false }), url = await upload(shot.original!); setNote(shot.note); setNow((list) => [...list, { url, alt: '' }].slice(0, MOST_ABOUT)); } finally { setDoing(false); } });
  return (
    <>
      <h3 class="dk-sub">Photos of the shop</h3><p>The front from the street helps people find you. Take the photo by day, without customers on it.</p>
      {now.length > 0 && <ol class="dk-places">{now.map((p, i) => (
        <li key={p.url}><img src={small(p.url)} alt="" /><label class="field dk-title"><span class="sr">What photo {i + 1} shows</span><input maxLength={100} placeholder="What it shows, like: our shop from the street" value={p.alt} onInput={(e) => setNow(now.map((x) => (x === p ? { ...x, alt: (e.target as HTMLInputElement).value } : x)))} /></label>
          <Moves name={p.alt || `photo ${i + 1}`} i={i} n={now.length} onMove={(to) => setNow(moveTo(now, i, to))} onOut={() => setNow(now.filter((x) => x !== p))} /></li>
      ))}</ol>}
      {now.length < MOST_ABOUT && <p><label class="btn quiet dk-file"><input class="sr" type="file" accept="image/*" disabled={busy} onChange={(e) => { const input = e.target as HTMLInputElement; add(input.files?.[0]); input.value = ''; }} /><Ico name="plus" size={20} />{doing ? 'Preparing the photo' : 'Add a photo'}</label></p>}
      {note && changed && <p class="soft" role="status">{note}</p>}
      {message && !changed && <Note>{message}</Note>}
      {changed && <Keep busy={busy} message={message} button="Save the photos" onSave={() => void run(async () => { await save({ type: 'settings', aboutPhotos: now }); say('The photos are on the site'); })} onUndo={undo} />}
      {!data.settings.aboutEn && now.length > 0 && <p class="soft">They show once there is a text above.</p>}
    </>
  );
}
