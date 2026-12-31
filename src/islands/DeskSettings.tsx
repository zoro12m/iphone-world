import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { Copy } from '~/lib/backup';
import { MOST_REVIEWS, WORDS, type Review } from '~/lib/reviews';
import { AlertSettings } from './DeskAlerts';
import { LedgerSettings } from './DeskLedger';
import { ask, say, Tabs } from './desk-parts';
import { justMade, type Member, type Part, type Screen } from './desk-types';
import { Field, niceDate, niceTime, Note, useSubmit, values } from './ui';

/** Says "Saved" for a moment after a form went through. */
function useSaved() {
  const [saved, setSaved] = useState(false);
  return [saved, () => { setSaved(true); setTimeout(() => setSaved(false), 2400); }] as const;
}
const touched = (e: Event) => (e.currentTarget as HTMLElement).setAttribute('data-dirty', '');

export default function Settings({ data, save, place, alerts }: Screen) {
  const owner = data.staff.role === 'owner';
  const ledger = owner && data.ledger !== null;
  const at = ['reviews', 'password', 'alerts'].includes(place.show) || (owner && ['team', 'backups'].includes(place.show)) || (ledger && place.show === 'ledger') ? place.show : '';
  return (
    <>
      <Tabs area="Settings" label="Settings" at={at} items={[{ key: '', label: 'Shop details' }, { key: 'reviews', label: 'Reviews' }, { key: 'alerts', label: 'Alerts' }, { key: 'password', label: 'Your password' }, ...(owner ? [{ key: 'team', label: 'Who works here' }, ...(ledger ? [{ key: 'ledger', label: 'Your ledger' }] : []), { key: 'backups', label: 'Backups' }] : [])]} />
      <div class="dk-prices">
        {at === '' && <Details data={data} save={save} place={place} />}
        {at === 'reviews' && <Reviews list={data.settings.reviews} save={save} />}
        {at === 'alerts' && <AlertSettings data={data} save={save} alerts={alerts} />}
        {at === 'password' && <Password save={save} onChange={alerts.check} />}
        {at === 'team' && <Team data={data} save={save} />}
        {at === 'ledger' && <LedgerSettings data={data} save={save} />}
        {at === 'backups' && <Backups save={save} />}
      </div>
    </>
  );
}

function Details({ data: { settings: s }, save, place }: Pick<Screen, 'data' | 'save' | 'place'>) {
  const { busy, message, fields, form, run } = useSubmit();
  const [saved, done] = useSaved();
  // The dashboard leads straight to the part that is still empty.
  useEffect(() => { if (place.show) document.getElementById(`dk-${place.show}`)?.scrollIntoView({ block: 'start' }); }, [place.n]);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const { announcementEnabled, accountsOn, ...v } = values(form.current!);
    void run(async () => {
      await save({ type: 'settings', ...v, announcementEnabled: announcementEnabled === 'on', accountsOn: accountsOn === 'on' });
      form.current?.removeAttribute('data-dirty');
      done();
    });
  };
  return (
      <form method="post" class="dk-parts" ref={form} noValidate onSubmit={submit} onInput={touched}>
        <section><header><h2>Contact</h2><p>These show on every page. Leave a box empty and the site leaves it out.</p></header><div class="dk-form">
        <Field label="WhatsApp number" name="whatsapp" type="tel" inputMode="tel" placeholder="70 123 456" defaultValue={s.whatsapp} error={fields.whatsapp} />
        <Field label="Phone number to show" name="phoneDisplay" type="tel" inputMode="tel" placeholder="70 123 456" defaultValue={s.phoneDisplay} error={fields.phoneDisplay} />
        <Field label="Email" name="email" type="email" placeholder="hello@example.com" defaultValue={s.email} error={fields.email} />
        <Field label="Google Maps link" name="mapsUrl" inputMode="url" placeholder="https://maps.app.goo.gl/..." defaultValue={s.mapsUrl} error={fields.mapsUrl} />
        <Field area label="Address" name="addressEn" hint="One line for the street, one for the town." defaultValue={s.addressEn} error={fields.addressEn} />
        <Field area label="Opening hours" name="hoursEn" hint="One line for each group of days." defaultValue={s.hoursEn} error={fields.hoursEn} />
        </div></section>
        <section><header><h2>Social pages</h2><p>Links at the bottom of the site.</p></header><div class="dk-form">
        <Field label="Instagram link" name="instagram" inputMode="url" placeholder="instagram.com/yourshop" defaultValue={s.instagram} error={fields.instagram} />
        <Field label="Facebook link" name="facebook" inputMode="url" placeholder="facebook.com/yourshop" defaultValue={s.facebook} error={fields.facebook} />
        <Field label="TikTok link" name="tiktok" inputMode="url" placeholder="tiktok.com/@yourshop" defaultValue={s.tiktok} error={fields.tiktok} />
        </div></section>
        <section><header><h2>News</h2><p>One line above the menu, for a holiday or an offer.</p></header><div class="dk-form">
        <div class="dk-wide"><Field label="Line at the top of every page" name="announcementEn" maxLength={140} placeholder="Cash on delivery all over Lebanon" defaultValue={s.announcementEn} error={fields.announcementEn} />
          <label class="dk-check"><input type="checkbox" name="announcementEnabled" defaultChecked={s.announcementEnabled} />Show this line</label></div>
        </div></section>
        <section><header><h2>Brands</h2><p>Their names pass by on the home page, below the first screen.</p></header><div class="dk-form">
        <div class="dk-wide"><Field area label="Brands you deal with" name="brands" hint="One on each line. Leave it empty and the strip goes away." defaultValue={s.brands} error={fields.brands} /></div>
        </div></section>
        <section id="dk-promises"><header><h2>What you promise</h2><p>Customers read this before they buy. Write only what you really do.</p></header><div class="dk-form">
        <Field area label="Warranty on new products" name="warrantyNew" maxLength={400} hint="How long, and what it covers. It shows on every new product and in the bag." defaultValue={s.warrantyNew} error={fields.warrantyNew} />
        <Field area label="Warranty on pre-owned phones" name="warrantyUsed" maxLength={400} hint="It shows on every pre-owned phone." defaultValue={s.warrantyUsed} error={fields.warrantyUsed} />
        <Field area label="Warranty on repairs" name="warrantyRepair" maxLength={400} hint="It shows on the repairs page." defaultValue={s.warrantyRepair} error={fields.warrantyRepair} />
        <Field area label="Giving something back" name="returns" maxLength={400} hint="Until when, in what state, and how they get their money." defaultValue={s.returns} error={fields.returns} />
        </div></section>
        <section><header><h2>Customer accounts</h2><p>Everyone can order, book and track without one.</p></header><div class="dk-form">
        <div class="dk-wide"><label class="dk-check"><input type="checkbox" name="accountsOn" defaultChecked={s.accountsOn} />Customers can make an account</label><p class="soft">Signing up needs emails that arrive, so try one yourself before you switch this on.</p></div>
        </div></section>
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <p class="dk-links dk-savebar"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save shop details'}</button>{saved && <span role="status">Saved. The site shows it now.</span>}</p>
      </form>
  );
}

/** What customers wrote. The home page shows it exactly as it stands here, so only real words belong in it. */
function Reviews({ list, save }: { list: Review[]; save: Part['save'] }) {
  const [open, setOpen] = useState<number | 'new' | null>(null);
  const { busy, message, run } = useSubmit();
  // Somebody who opens the next one while this one is saved keeps it open.
  const keep = (reviews: Review[], said: string) => run(async () => { await save({ type: 'reviews', reviews }); setOpen((now) => (now === open ? null : now)); say(said); });
  const stars = (n: number) => <span role="img" aria-label={`${n} of 5 stars`}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;
  return (
    <section><h2>Reviews</h2><p>They show on the home page. Type only what a customer really wrote to you, and only when they said yes. From four reviews on, they pass by slowly.</p>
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

function Password({ save, onChange }: { save: Part['save']; onChange(): void }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [saved, done] = useSaved();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await save({ path: 'password', current: v.current, next: v.next }); form.current?.reset(); done(); onChange(); });
  };
  return (
    <section><h2>Your password</h2><p>A new password signs you out on every other device.</p>
      <form method="post" class="dk-form" ref={form} noValidate onSubmit={submit}>
        <Field label="Password now" name="current" type="password" autocomplete="current-password" error={fields.current} />
        <Field label="New password" name="next" type="password" autocomplete="new-password" hint="At least 8 characters." error={fields.next} />
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <p class="dk-links dk-wide"><button class="btn" disabled={busy}>{busy ? 'Saving' : 'Change password'}</button>{saved && <span role="status">Your password is changed.</span>}</p>
      </form>
    </section>
  );
}

function Team({ data, save }: Part) {
  const [open, setOpen] = useState<number | 'new' | null>(null);
  return (
    <section><h2>Who works here</h2><p>Staff do the daily work: orders, repairs, stock, products and prices. They do not see what goods cost you, your profit or this list, and they cannot delete an order.</p>
      <ul class="dk-team">{data.team.map((m) => (
        <li key={m.id}><div><p><b>{m.name || m.email}</b><small>{m.name && m.email}</small></p><p>{m.role === 'owner' ? 'Owner' : 'Staff'}{!m.active && ', cannot sign in'}<small>{m.last_login_at ? `Last here ${niceDate(m.last_login_at)}` : 'Never signed in'}</small></p>
          <button class="btn small quiet" type="button" aria-expanded={open === m.id} aria-label={`Change ${m.name || m.email}`} onClick={() => setOpen(open === m.id ? null : m.id)}>{open === m.id ? 'Close' : 'Change'}</button></div>
          {open === m.id && <Account member={m} self={m.id === data.staff.id} save={save} onDone={() => setOpen(null)} />}</li>
      ))}</ul>
      {open === 'new' ? <Account save={save} onDone={() => setOpen(null)} /> : <button class="btn" type="button" onClick={() => setOpen('new')}>Add someone</button>}
    </section>
  );
}

function Account({ member: m, self, save, onDone }: { member?: Member; self?: boolean; save: Part['save']; onDone(): void }) {
  const { busy, message, fields, form, run } = useSubmit();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await save({ type: 'account', id: m?.id ?? null, name: v.name, email: v.email.trim(), role: self ? m!.role : v.role, active: self ? true : v.active === 'on', password: v.password ?? '' });
      say(m ? 'The account is saved' : `${v.name || v.email} can sign in now`);
      onDone();
    });
  };
  return (
    <form method="post" class="dk-form dk-account" ref={form} noValidate onSubmit={submit} onInput={touched}>
      <Field label="Name" name="name" defaultValue={m?.name} error={fields.name} />
      <Field label="Email" name="email" type="email" autocomplete="off" defaultValue={m?.email} error={fields.email} />
      {!self && <Field label="Can do" name="role" defaultValue={m?.role ?? 'staff'} error={fields.role}><option value="staff">Staff</option><option value="owner">Owner, everything</option></Field>}
      {!self && <Field label={m ? 'New password' : 'Password'} name="password" type="password" autocomplete="new-password" hint={m ? 'Leave it empty to keep the old one.' : 'At least 8 characters. Tell it to them in person.'} error={fields.password} />}
      {!self && <label class="dk-check dk-wide"><input type="checkbox" name="active" defaultChecked={m?.active ?? true} />Can sign in</label>}
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : m ? 'Save account' : 'Add account'}</button><button class="btn quiet" type="button" onClick={onDone}>Cancel</button></p>
    </form>
  );
}

const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;
const size = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

/** Fetched first and saved then, so a copy that cannot be read says so here instead of leaving half a file on the computer. */
async function download({ at }: Copy) {
  const res = await fetch(`/api/staff/backup?copy=${encodeURIComponent(at)}`).catch(() => null);
  const file = res?.ok ? await res.blob().catch(() => null) : null;
  if (!file) {
    const answer = res && !res.ok ? ((await res.json().catch(() => null)) as { error?: string; message?: string } | null) : null;
    throw new SendError(answer?.message ?? 'The file did not arrive. Check your internet, then try again.', answer?.error ?? 'offline');
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: `iphone-world-${at.slice(0, 10)}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

function Backups({ save }: { save: Part['save'] }) {
  const [list, setList] = useState<Copy[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, done] = useSaved();
  const { busy, message, run } = useSubmit();
  const [fetching, setFetching] = useState('');
  useEffect(() => { send<{ copies: Copy[] }>('staff/backup').then((r) => setList(r.copies), (e: SendError) => setProblem(e.message)); }, []);
  const make = () => void run(async () => {
    const copy = await save<Copy>({ path: 'backup' });
    justMade.at = copy.at;
    setList((old) => [copy, ...(old ?? [])]);
    setProblem(null);
    done();
  });
  const fetchOne = (c: Copy) => { setFetching(c.at); void run(() => download(c)).then(() => setFetching('')); };
  return (
    <section><h2>Backups</h2>
      <p>Once a week the site saves a copy of everything in this desk: products, stock, orders, repairs, customers and settings. It keeps one for each of the last 12 weeks, in a private place away from the shop's own database. If something ever goes wrong, your developer can put a copy back.</p>
      {problem && <Note>{problem}</Note>}
      {!list && !problem && <p role="status">Looking for your copies</p>}
      {list?.length === 0 && <p class="dk-none">No copy yet. The site makes the first one by itself within 15 minutes.</p>}
      {list && list.length > 0 && <ul class="dk-team">{list.map((c) => (
        <li key={c.at}><div><p><b>{niceTime(c.at)}</b><small>{count(c.products, 'product')} and {count(c.orders, 'order')}</small></p><p class="num">{size(c.bytes)}</p>
          <button class="btn small quiet" type="button" disabled={busy} aria-label={`Download the copy of ${niceTime(c.at)}`} onClick={() => fetchOne(c)}>{fetching === c.at ? 'Fetching' : 'Download'}</button></div></li>
      ))}</ul>}
      {message && <Note>{message}</Note>}
      <p class="dk-links"><button class="btn" type="button" disabled={busy} onClick={make}>{busy && !fetching ? 'Saving' : 'Make a copy now'}</button>{saved && <span role="status">The copy is saved.</span>}</p>
      <p class="soft">A downloaded file holds the names, phone numbers and addresses of your customers, so keep it where nobody else can open it. Staff passwords and the photos you uploaded are not in it: keep your own photos too.</p>
    </section>
  );
}
