import { useState } from 'preact/hooks';
import { deviceName, testAlert, thisDevice, turnOff, turnOn, type Alerts } from '~/client/alerts';
import { ask, attempt } from './desk-parts';
import { linkTo, type Screen } from './desk-types';
import { Ico, niceDate, Note, useSubmit } from './ui';

/** What the desk knows about alerts on this device. `now` is null while it is still looking. */
export interface AlertBox { now: Alerts | null; set(next: Alerts): void; check(): void }

const slot = 'iw-desk-no-alerts';
const remembered = () => { try { return localStorage.getItem(slot) === '1'; } catch { return false; } };
const remember = (no: boolean) => { try { if (no) localStorage.setItem(slot, '1'); else localStorage.removeItem(slot); } catch { /* It asks again next time. */ } };

/** Turns alerts on from a tap, and says in the same place why it did not work. */
function useTurnOn({ data, save, alerts }: Pick<Screen, 'data' | 'save' | 'alerts'>) {
  const { busy, message, run } = useSubmit();
  return { busy, message, on: () => void run(async () => { alerts.set(await turnOn(data.pushKey!, save)); remember(false); }) };
}

/** On the dashboard until somebody turns alerts on here, or says that this is not the place for them. */
export function AlertCard({ data, save, alerts }: Pick<Screen, 'data' | 'save' | 'alerts'>) {
  const [no, setNo] = useState(remembered);
  const { busy, message, on } = useTurnOn({ data, save, alerts });
  const state = alerts.now?.state;
  const here = thisDevice();
  if (!data.pushKey) return data.alertsOn ? null : <p class="dk-bell"><Ico name="bell" /><span>Alerts on your phone are not set up yet, so look here for new orders.</span></p>;
  if (no || !state || state === 'on') return null;
  const can = state === 'off' || state === 'install';
  // Somebody already hears about new orders, and this browser cannot: nothing to say.
  if (!can && data.alertsOn) return null;
  return (
    <section class="dk-bell" aria-label="Alerts"><Ico name="bell" />
      <div>
        <p>{can ? <><b>Hear about new orders on {here}.</b> {here === 'this computer' ? 'It works while your browser is open. Open the desk on your phone to hear them there too.' : 'Also when the desk is closed.'}</>
          : <><b>Nobody hears about new orders yet.</b> Open the desk on your phone and turn on alerts there.</>}</p>
        {message && <Note>{message}</Note>}
      </div>
      <p class="dk-links">
        {state === 'off' && <button class="btn small" type="button" disabled={busy} onClick={on}>{busy ? 'One moment' : 'Turn on alerts'}</button>}
        {state === 'install' && <a class="btn small" href={linkTo('Settings', 'alerts')}>Show me how</a>}
        <button class="link" type="button" onClick={() => { remember(true); setNo(true); }}>Not here</button>
      </p>
    </section>
  );
}

const Steps = () => (
  <ol class="dk-steplist">
    <li>Tap Share, the square with the arrow at the bottom or the top of Safari. On a newer {deviceName()} it can be behind the three dots.</li>
    <li>Scroll down in the list and tap <b>Add to Home Screen</b>.</li>
    <li>If you see <b>Open as Web App</b>, leave it on. Then tap <b>Add</b>.</li>
    <li>Open the desk with its new icon, sign in there, and tap <b>Turn on alerts</b>.</li>
  </ol>
);

/** Under Settings: this device first, and then everywhere else this person hears about new work. */
export function AlertSettings({ data, save, alerts }: Pick<Screen, 'data' | 'save' | 'alerts'>) {
  const { busy, message, on } = useTurnOn({ data, save, alerts });
  const { state, id } = alerts.now ?? {};
  const here = thisDevice(), apple = /iPhone|iPad/.test(deviceName());
  const others = data.devices.filter((d) => d.id !== id);
  const stop = async () => { if (await ask(stopHere)) attempt(async () => alerts.set(await turnOff(save)), 'Alerts are off here'); };
  return (
    <section><h2>Alerts</h2>
      <p>A short alert for each new order, repair, trade-in and question, also when the desk is closed. Everybody turns them on for themselves, on their own phone.</p>
      {!data.pushKey && <p class="dk-none">Alerts are not set up yet. Your developer can add them.</p>}
      {data.pushKey && !state && <p role="status">Looking at {here}</p>}
      {data.pushKey && state && (
        <div class="dk-here" data-on={state === 'on' || undefined}>
          <p><Ico name="bell" /><b>{state === 'on' ? `Alerts are on for ${here}` : `Alerts are off on ${here}`}</b></p>
          {state === 'install' && <><p>Apple only allows them for the desk as an app on your Home Screen. You do this once:</p><Steps /></>}
          {state === 'refused' && <p>Somebody said no when {here} asked, so it does not ask again. {apple
            ? 'Open Settings on it, then Notifications, choose the desk, and allow them. Then come back here.'
            : 'Tap the sign next to the address of this page, allow notifications there, and come back here.'}</p>}
          {state === 'unsupported' && <p>This browser cannot show them. {apple ? 'It takes iOS 16.4 or newer, so update your software first.' : 'Open the desk in Chrome, Edge or Firefox, or on your phone.'}</p>}
          {state === 'off' && here === 'this computer' && <p>They show up while your browser is open. For the whole day, turn them on on your phone too.</p>}
          {message && <Note>{message}</Note>}
          {state === 'off' && <p class="dk-links"><button class="btn lime" type="button" disabled={busy} onClick={on}>{busy ? 'One moment' : 'Turn on alerts'}</button></p>}
          {state === 'on' && <p class="dk-links"><button class="btn" type="button" onClick={() => attempt(() => testAlert(save), 'A test is on its way')}>Send a test</button><button class="btn quiet" type="button" onClick={() => void stop()}>Turn off</button></p>}
        </div>
      )}
      {others.length > 0 && <><h3>{state === 'on' ? 'Also on' : 'You hear them on'}</h3>
        <ul class="dk-team">{others.map((d) => (
          <li key={d.id}><div><p><b>{d.label || 'Another device'}</b></p><p>Since {niceDate(d.created_at)}</p>
            <button class="btn small quiet" type="button" aria-label={`Turn off on ${d.label || 'the other device'}`} onClick={() => attempt(() => save({ path: 'device', type: 'forget', id: d.id }), 'Alerts are off there')}>Turn off</button></div></li>
        ))}</ul></>}
      <p class="soft">An alert says what was ordered and the total. Names, phone numbers and addresses stay in the desk.</p>
      {data.staff.role === 'owner' && data.pushKey && <Evening at={data.house.dayReport ?? ''} save={save} />}
    </section>
  );
}

const stopHere = { title: 'Turn off alerts here?', text: 'New orders still wait for you in the desk, but nothing tells you about them here.', yes: 'Turn off', no: 'Keep them on' };
/** Asked before somebody signs out. Whoever has this device next must not hear about the shop. */
export const stopAndLeave = () => ask({ title: `Sign out and stop alerts on ${thisDevice()}?`, text: 'Alerts belong to whoever is signed in. If you stay signed in they go on, also when the desk is closed.', yes: 'Sign out', no: 'Stay signed in' });

const hours = ['18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
/** One alert at the end of the day with what it brought. Only an owner gets it, and only when they want it. */
function Evening({ at, save }: { at: string } & Pick<Screen, 'save'>) {
  return (
    <div class="dk-evening"><h3>How the day was</h3>
      <p>One alert each evening with what was collected, the orders and what still waits. Only owners get it.</p>
      <label class="field"><span class="sr">When the alert about the day comes</span>
        <select value={at} onChange={(e) => { const to = (e.target as HTMLSelectElement).value; attempt(() => save({ type: 'day_report', at: to }), to ? `You hear it at ${to}` : 'No alert in the evening'); }}>
          <option value="">No, thanks</option>{[...new Set([...hours, ...(at ? [at] : [])])].sort().map((h) => <option key={h} value={h}>At {h}</option>)}
        </select></label>
    </div>
  );
}
