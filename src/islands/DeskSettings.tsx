import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { Copy } from '~/lib/backup';
import { MOST_DAYS_OFF, sayDay, shopDay } from '~/lib/day';
import { readHours, sayHours } from '~/lib/hours';
import { AlertSettings } from './DeskAlerts';
import { LedgerSettings } from './DeskLedger';
import { Log, State } from './DeskLog';
import { SignedIn, TwoSteps } from './DeskSignIn';
import { Boxes, Rooms, say, touched, useSaved, type Room } from './desk-parts';
import { justMade, type Member, type Part, type Screen } from './desk-types';
import { Delivery, RepairPrices, TradeInValues } from './DeskPrices';
import { Field, niceDate, niceTime, Note, useSubmit, values } from './ui';

const still = (...missing: (string | false)[]) => { const list = missing.filter(Boolean); return list.length ? `Still empty: ${list.join(', ')}` : null; };
/** Everything about the shop that rarely changes. Each line opens a page with its own button to save. */
export default function Settings({ data, save, place, alerts, leave }: Screen & { leave(): void }) {
  const { settings: s, zones, repairPrices, tradeInValues, staff, ledger, team, backup } = data, owner = staff.role === 'owner', part = { data, save };
  const contact = still(!s.whatsapp && 'WhatsApp', !s.phoneDisplay && 'phone number', !s.addressEn && 'address', !s.hoursEn && 'opening hours');
  const promises = still(!s.warrantyNew && 'new products', !s.warrantyUsed && 'pre-owned phones', !s.warrantyRepair && 'repairs', !s.returns && 'returns');
  const offered = zones.filter((z) => z.active).length, models = new Set(repairPrices.map((p) => p.model)).size;
  const groups: { name: string; rooms: Room[] }[] = [
    { name: 'The shop', rooms: [
      { key: 'contact', icon: 'pin', name: 'Contact and hours', now: contact ?? s.phoneDisplay, missing: Boolean(contact), body: () => <Contact {...part} /> },
      { key: 'promises', icon: 'check', name: 'Warranty and returns', now: promises ?? 'Filled in', missing: Boolean(promises), body: () => <Promises {...part} /> },
      { key: 'checks', icon: 'list', name: 'What you check', now: s.usedChecks ? count(s.usedChecks.split('\n').length, 'check') : 'No list yet', body: () => <UsedChecks {...part} /> },
      { key: 'days-off', icon: 'clock', name: 'Days off', now: s.daysOff.find((d) => d.on >= shopDay()) ? `Next: ${sayDay(s.daysOff.find((d) => d.on >= shopDay())!.on)}` : 'None ahead', body: () => <DaysOff {...part} /> },
      { key: 'terms', icon: 'list', name: 'Company and conditions', now: still(!s.companyLine && 'company', !s.saleTerms && 'conditions') ?? 'Filled in', body: () => <SaleTerms {...part} /> },
      { key: 'accounts', icon: 'user', name: 'Customer accounts', now: s.accountsOn ? 'On' : 'Off', body: () => <Accounts {...part} /> },
    ] },
    { name: 'Prices', rooms: [
      { key: 'repair-prices', icon: 'repair', name: 'Repair prices', now: models ? count(models, 'model') : 'None yet', missing: !models, body: () => <RepairPrices {...part} /> },
      { key: 'trade-in', icon: 'trade', name: 'Trade-in values', now: tradeInValues.length ? count(tradeInValues.length, 'phone') : 'None yet', missing: !tradeInValues.length, body: () => <TradeInValues {...part} /> },
      { key: 'pay', icon: 'cash', name: 'Ways to pay', now: ['Cash', s.whishNumber && 'Whish', s.omtDetails && 'OMT'].filter(Boolean).join(', '), body: () => <WaysToPay {...part} /> },
      { key: 'delivery', icon: 'track', name: 'Delivery', now: offered ? count(offered, 'area') : 'No area yet', missing: !offered, body: () => <Delivery {...part} /> },
    ] },
    { name: 'This desk', rooms: [
      { key: 'alerts', icon: 'bell', name: 'Alerts', now: alerts.now?.state === 'on' ? 'On for this device' : data.alertsOn ? 'Off for this device' : 'Nobody hears about new work', missing: !data.alertsOn, body: () => <AlertSettings data={data} save={save} alerts={alerts} /> },
      { key: 'password', icon: 'settings', name: 'Your sign-in', now: 'Password, second step, devices', body: () => <><Password save={save} onChange={alerts.check} /><TwoSteps save={save} /><SignedIn save={save} owner={owner} /></> },
      ...(owner ? [
        { key: 'team', icon: 'people', name: 'Who works here', now: count(team.filter((m) => m.active).length, 'account'), body: () => <Team {...part} /> },
        ...(ledger ? [{ key: 'ledger', icon: 'approve', name: 'Your ledger', now: ledger.link?.lookedAt ? 'Linked' : 'Not linked yet', body: () => <LedgerSettings {...part} /> }] : []),
        { key: 'backups', icon: 'box', name: 'Backups', now: backup?.last ? `Last copy ${niceDate(backup.last)}` : 'Every day', body: () => <Backups save={save} /> },
        { key: 'log', icon: 'list', name: 'Who changed what', body: () => <Log /> },
        { key: 'state', icon: 'check', name: 'Is everything working?', body: () => <State data={data} /> },
      ] as Room[] : []),
    ] },
  ];
  return <Rooms area="Settings" at={place.show} groups={groups} foot={<p class="dk-links dk-foot-links" data-phone><a class="btn small quiet" href="/" target="_blank" rel="noopener">See the shop</a><button class="btn small quiet" type="button" onClick={leave}>Sign out</button></p>} />;
}

/** The hours, and under them how the site understands what was typed: then nobody finds out from a customer that "Open now" is wrong. */
function Hours({ now, error }: { now: string; error?: string }) {
  const [text, setText] = useState(now);
  const typed = text.split('\n').map((l) => l.trim()).filter(Boolean), read = readHours(typed);
  return <Field area label="Opening hours" name="hoursEn" placeholder={'Monday to Saturday: 9:00 to 20:00\nFriday: 9:00 to 11:30, 14:00 to 20:00\nSunday: closed'} defaultValue={now} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} error={error}
    hint={read ? `The site understands: ${sayHours(read)}. It says “Open now” by itself.` : typed.length ? 'It shows as you typed it, but the site cannot tell from it whether you are open. Write it like Monday to Saturday: 9:00 to 20:00.' : 'One line for each group of days, like Monday to Saturday: 9:00 to 20:00. The site then says “Open now” by itself.'} />;
}

const Contact = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Contact and hours</h2><p>These show on every page. Leave a box empty and the site leaves it out.</p>
    <Boxes save={save} button="Save contact">{(fields) => <>
      <Field label="WhatsApp number" name="whatsapp" type="tel" inputMode="tel" placeholder="70 123 456" defaultValue={s.whatsapp} error={fields.whatsapp} />
      <Field label="Phone number to show" name="phoneDisplay" type="tel" inputMode="tel" placeholder="70 123 456" defaultValue={s.phoneDisplay} error={fields.phoneDisplay} />
      <Field label="Email" name="email" type="email" placeholder="hello@example.com" defaultValue={s.email} error={fields.email} />
      <Field label="Google Maps link" name="mapsUrl" inputMode="url" placeholder="https://maps.app.goo.gl/..." defaultValue={s.mapsUrl} error={fields.mapsUrl} />
      <Field area label="Address" name="addressEn" hint="One line for the street, one for the town." defaultValue={s.addressEn} error={fields.addressEn} />
      <Hours now={s.hoursEn} error={fields.hoursEn} />

      <Field label="Instagram link" name="instagram" inputMode="url" placeholder="instagram.com/yourshop" hint={`For your page there: ${location.host}/links has everything of the shop behind one link.`} defaultValue={s.instagram} error={fields.instagram} />
      <Field label="Facebook link" name="facebook" inputMode="url" placeholder="facebook.com/yourshop" defaultValue={s.facebook} error={fields.facebook} />
      <Field label="TikTok link" name="tiktok" inputMode="url" placeholder="tiktok.com/@yourshop" defaultValue={s.tiktok} error={fields.tiktok} />
    </>}</Boxes>
  </section>
);

/** Holidays and other days off. Each is over by itself the day after. */
function DaysOff({ data: { settings: s }, save }: Part) {
  const today = shopDay(), ahead = s.daysOff.filter((d) => d.on >= today), { busy, message, fields, form, run } = useSubmit();
  const keep = (daysOff: { on: string; why: string }[], said: string) => run(async () => { await save({ type: 'settings', daysOff }); form.current?.reset(); say(said); });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      if (!v.on) throw new SendError('Choose the day.', 'day', { on: 'Choose the day.' });
      if (v.on < today) throw new SendError('This day is over.', 'day', { on: 'This day is over.' });
      // From one day to another: each of them is a line of its own.
      const last = v.until && v.until > v.on ? v.until : v.on, all: { on: string; why: string }[] = [];
      for (let t = Date.parse(`${v.on}T12:00:00Z`); t <= Date.parse(`${last}T12:00:00Z`) && all.length <= MOST_DAYS_OFF; t += 86_400_000) all.push({ on: new Date(t).toISOString().slice(0, 10), why: v.why.trim() });
      await save({ type: 'settings', daysOff: [...ahead.filter((d) => !all.some((a) => a.on === d.on)), ...all].sort((a, b) => a.on.localeCompare(b.on)) });
      form.current?.reset();
      say(all.length > 1 ? `${all.length} days are saved` : 'The day is saved');
    });
  };
  return (
    <section><h2>Days off</h2><p>Holidays, or a day you stay closed. The site says “Closed today” by itself, and nobody can choose the day for a repair.</p>
      {ahead.length > 0 && <ul class="dk-team">{ahead.map((d) => <li key={d.on}><div><p><b>{sayDay(d.on)}</b>{d.why && <small>{d.why}</small>}</p><button class="btn small quiet" type="button" disabled={busy} aria-label={`Open on ${sayDay(d.on)} after all`} onClick={() => void keep(ahead.filter((x) => x !== d), 'The shop is open that day')}>Take out</button></div></li>)}</ul>}
      <form method="post" class="dk-form" ref={form} noValidate onSubmit={submit} onInput={touched}>
        <Field label="Closed on" name="on" type="date" error={fields.on} /><Field label="Until (optional)" name="until" type="date" hint="For more than one day." error={fields.until} />
        <div class="dk-wide"><Field label="What for (optional)" name="why" maxLength={40} placeholder="Eid al-Fitr" error={fields.why} /></div>
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Add'}</button></p>
      </form>
    </section>
  );
}

const WaysToPay = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Ways to pay</h2><p>Cash is always there. Fill in one of these, and customers can send the money before they get their order. They see where to send it once the order is placed.</p>
    <Boxes save={save} button="Save">{(fields) => <>
      <Field label="Number for Whish" name="whishNumber" type="tel" inputMode="tel" placeholder="70 123 456" defaultValue={s.whishNumber} error={fields.whishNumber} />
      <div class="dk-wide"><Field area label="What they need at OMT" name="omtDetails" maxLength={300} placeholder={'Full name of who collects it\nPhone number'} defaultValue={s.omtDetails} error={fields.omtDetails} /></div>
    </>}</Boxes>
  </section>
);

const SaleTerms = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Company and conditions</h2><p>What a customer can read before they buy. Ask somebody who knows the law in Lebanon to read it once. Empty boxes stay off the site.</p>
    <Boxes save={save} button="Save">{(fields) => <>
      <div class="dk-wide"><Field label="Name and number of the company" name="companyLine" maxLength={160} hint="As it is registered. It stands at the end of every page." defaultValue={s.companyLine} error={fields.companyLine} /></div>
      <div class="dk-wide"><Field area label="Conditions of sale" name="saleTerms" maxLength={6000} hint="One sentence on each line. A line that starts with # is a heading. It gets a page of its own." defaultValue={s.saleTerms} error={fields.saleTerms} /></div>
    </>}</Boxes>
  </section>
);

const Promises = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Warranty and returns</h2><p>Customers read this before they buy. Write only what you really do.</p>
    <Boxes save={save} button="Save warranty and returns" read={(v) => ({ ...v, ...Object.fromEntries(['warrantyMonthsNew', 'warrantyMonthsUsed', 'warrantyMonthsRepair'].map((k) => [k, Number(v[k]) || 0])) })}>{(fields) => <>
      <Field area label="Warranty on new products" name="warrantyNew" maxLength={400} hint="How long, and what it covers. It shows on every new product and in the bag." defaultValue={s.warrantyNew} error={fields.warrantyNew} />
      <Field area label="Warranty on pre-owned phones" name="warrantyUsed" maxLength={400} hint="It shows on every pre-owned phone." defaultValue={s.warrantyUsed} error={fields.warrantyUsed} />
      <Field area label="Warranty on repairs" name="warrantyRepair" maxLength={400} hint="It shows on the repairs page." defaultValue={s.warrantyRepair} error={fields.warrantyRepair} />
      <Field area label="Giving something back" name="returns" maxLength={400} hint="Until when, in what state, and how they get their money." defaultValue={s.returns} error={fields.returns} />
      <div class="dk-wide"><p><b>For how many months?</b> Then every order and repair says by itself until which day it has a warranty. Empty: it says nothing.</p>
        <div class="dk-3">{([['warrantyMonthsNew', 'New products'], ['warrantyMonthsUsed', 'Pre-owned phones'], ['warrantyMonthsRepair', 'Repairs']] as const).map(([name, label]) => <Field key={name} label={label} name={name} type="number" min="0" max="60" step="1" inputMode="numeric" defaultValue={s[name] || ''} error={fields[name]} />)}</div></div>
    </>}</Boxes>
  </section>
);

/** What most shops look at. Nothing of it is on the site until somebody saves it, and then only on phones where it is ticked. */
const firstChecks = ['Screen and touch', 'True Tone', 'Face ID or Touch ID', 'All cameras', 'Speakers and microphones', 'Buttons', 'Charging', 'Wi-Fi, mobile network and Bluetooth', 'Signed out of iCloud', 'Parts and service page', 'IMEI not reported as stolen'];
function UsedChecks({ data: { settings: s }, save }: Part) {
  const [text, setText] = useState(s.usedChecks);
  return (
    <section><h2>What you check on a pre-owned phone</h2><p>Write down what you really look at, one thing on each line. Then you tick it on each pre-owned phone, and customers see what is ticked. The list also gets a page of its own.</p>
      <Boxes save={save} button="Save the list">{(fields) => <>
        <div class="dk-wide dk-tall"><Field area label="What you look at" name="usedChecks" value={text} error={fields.usedChecks} onInput={(e) => setText((e.target as unknown as HTMLTextAreaElement).value)} />
          {!text.trim() && <button class="link" type="button" onClick={() => setText(firstChecks.join('\n'))}>Start with what most shops check</button>}</div>
        <div class="dk-wide"><Field area label="How you do it (optional)" name="usedChecksHow" maxLength={1000} hint="A few words for the page: who looks at it, and what you do when something is not right." defaultValue={s.usedChecksHow} error={fields.usedChecksHow} /></div>
      </>}</Boxes>
    </section>
  );
}

const Accounts = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Customer accounts</h2><p>Everyone can order, book and track without one.</p>
    <Boxes save={save} button="Save" read={(v) => ({ accountsOn: v.accountsOn === 'on' })}>{() => (
      <div class="dk-wide"><label class="dk-check"><input type="checkbox" name="accountsOn" defaultChecked={s.accountsOn} />Customers can make an account</label><p class="soft">Signing up needs emails that arrive, so try one yourself before you switch this on.</p></div>
    )}</Boxes>
  </section>
);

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
        <li key={m.id}><div><p><b>{m.name || m.email}</b><small>{m.name && m.email}</small></p><p>{m.role === 'owner' ? 'Owner' : 'Staff'}{!m.active && ', cannot sign in'}<small>{m.last_login_at ? `Last here ${niceDate(m.last_login_at)}` : 'Never signed in'}{m.second && ', with a second step'}</small></p>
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
      await save({ type: 'account', id: m?.id ?? null, name: v.name, email: v.email.trim(), role: self ? m!.role : v.role, active: self ? true : v.active === 'on', password: v.password ?? '', second_off: v.second_off === 'on' });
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
      {!self && m?.second && <label class="dk-check dk-wide"><input type="checkbox" name="second_off" />Turn off their second step, because they lost the phone with their codes</label>}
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
      <p>Every day the site saves a copy of everything in this desk: products, stock, orders, repairs, customers and settings. It keeps one for each of the last 7 days and one for each of the last 12 weeks, in a private place away from the shop's own database. If something ever goes wrong, your developer can put a copy back.</p>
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
