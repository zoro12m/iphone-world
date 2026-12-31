import { useState } from 'preact/hooks';
import { MOST_REVIEWS, WORDS, type Review } from '~/lib/reviews';
import { ask, say, touched } from './desk-parts';
import type { Part } from './desk-types';
import { Field, Note, useSubmit, values } from './ui';

/** What customers wrote. The home page shows it exactly as it stands here, so only real words belong in it. */
export function Reviews({ list, save }: { list: Review[]; save: Part['save'] }) {
  const [open, setOpen] = useState<number | 'new' | null>(null);
  const { busy, message, run } = useSubmit();
  // Somebody who opens the next one while this one is saved keeps it open.
  const keep = (reviews: Review[], said: string) => run(async () => { await save({ type: 'reviews', reviews }); setOpen((now) => (now === open ? null : now)); say(said); });
  const stars = (n: number) => <span role="img" aria-label={`${n} of 5 stars`}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;
  return (
    <section><h2>Reviews</h2><p>Type only what a customer really wrote to you, and only when they said yes. From four reviews on, they pass by slowly.</p>
      {list.length > 0 && <ul class="dk-team">{list.map((r, i) => (
        <li key={`${r.name}|${r.words}`}><div><p><b>{r.name}</b><small>{stars(r.stars)}{r.about && ` ${r.about}`}</small></p><p>{r.words}</p>
          <button class="btn small quiet" type="button" aria-expanded={open === i} aria-label={`Change the review of ${r.name}`} onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'Close' : 'Change'}</button></div>
          {open === i && <ReviewForm review={r} busy={busy} onCancel={() => setOpen(null)} onSave={(one) => keep(list.map((x, n) => (n === i ? one : x)), 'The review is saved')}
            onRemove={() => void ask({ title: `Take the review of ${r.name} off the site?`, text: 'It is gone from the home page at once.', yes: 'Take it off' }).then((yes) => { if (yes) void keep(list.filter((_, n) => n !== i), 'The review is gone'); })} />}</li>
      ))}</ul>}
      {!list.length && open !== 'new' && <p class="dk-none">No review yet. Until there is one, the home page asks customers to write the first.</p>}
      {message && <Note>{message}</Note>}
      {open === 'new' ? <ReviewForm busy={busy} onCancel={() => setOpen(null)} onSave={(one) => keep([one, ...list], 'The review is on the site')} />
        : list.length < MOST_REVIEWS ? <button class="btn" type="button" onClick={() => setOpen('new')}>Add a review</button> : <p class="soft">The home page shows {MOST_REVIEWS} at most. Take one off to add another.</p>}
    </section>
  );
}

function ReviewForm({ review: r, busy, onSave, onCancel, onRemove }: { review?: Review; busy: boolean; onSave(one: Review): void; onCancel(): void; onRemove?(): void }) {
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(e.currentTarget as HTMLFormElement), missing: Record<string, string> = {};
    if (!v.name.trim()) missing.name = 'Write the name of the customer.';
    if (v.words.trim().length < 3) missing.words = 'Write what they said.';
    setWrong(missing);
    if (!Object.keys(missing).length) onSave({ name: v.name.trim(), stars: Number(v.stars), words: v.words.trim(), about: v.about.trim() });
  };
  return (
    <form method="post" class="dk-form dk-account" noValidate onSubmit={submit} onInput={touched}>
      <Field label="Name of the customer" name="name" maxLength={60} hint="A first name is enough." defaultValue={r?.name} error={wrong.name} />
      <Field label="Stars" name="stars" defaultValue={String(r?.stars ?? 5)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n === 1 ? '1 star' : `${n} stars`}</option>)}</Field>
      <div class="dk-wide"><Field area label="What they wrote" name="words" maxLength={WORDS} hint="In their own words. Two or three sentences look best." defaultValue={r?.words} error={wrong.words} /></div>
      <Field label="What it was about (optional)" name="about" maxLength={40} placeholder="iPhone 15 Pro, or Repair" defaultValue={r?.about} />
      <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save review'}</button><button class="btn quiet" type="button" onClick={onCancel}>Cancel</button>{onRemove && <button class="link" type="button" disabled={busy} onClick={onRemove}>Take it off the site</button>}</p>
    </form>
  );
}
