import { useEffect, useState } from 'preact/hooks';
import { say, Tabs } from './desk-parts';
import type { Member, Part, Screen } from './desk-types';
import { Field, niceDate, Note, useSubmit, values } from './ui';

/** Says "Saved" for a moment after a form went through. */
function useSaved() {
  const [saved, setSaved] = useState(false);
  return [saved, () => { setSaved(true); setTimeout(() => setSaved(false), 2400); }] as const;
}
const touched = (e: Event) => (e.currentTarget as HTMLElement).setAttribute('data-dirty', '');

export default function Settings({ data, save, place }: Screen) {
  const owner = data.staff.role === 'owner';
  const at = place.show === 'password' || (owner && place.show === 'team') ? place.show : '';
  return (
    <>
      <Tabs area="Settings" label="Settings" at={at} items={[{ key: '', label: 'Shop details' }, { key: 'password', label: 'Your password' }, ...(owner ? [{ key: 'team', label: 'Who works here' }] : [])]} />
      <div class="dk-prices">
        {at === '' && <Details data={data} save={save} place={place} />}
        {at === 'password' && <Password save={save} />}
        {at === 'team' && <Team data={data} save={save} />}
      </div>
    </>
  );
}

function Details({ data: { settings: s }, save, place }: Omit<Screen, 'go'>) {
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

function Password({ save }: { save: Part['save'] }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [saved, done] = useSaved();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await save({ path: 'password', current: v.current, next: v.next }); form.current?.reset(); done(); });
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
