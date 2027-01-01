import { useEffect, useState } from 'preact/hooks';
import { qrCode } from '~/client/scan';
import { send, type SendError } from '~/client/send';
import { attempt, say, when } from './desk-parts';
import type { Save } from './desk-types';
import { Field, niceDate, Note, useSubmit, values } from './ui';

interface State { on: boolean; since: string | null; left: number }

/** A code from an app next to the password. Everybody decides for themselves, and can do without it again. */
export function TwoSteps({ save }: { save: Save }) {
  const [now, setNow] = useState<State | null>(null), [problem, setProblem] = useState<string | null>(null);
  const [fresh, setFresh] = useState<{ key: string; address: string } | null>(null), [codes, setCodes] = useState<string[] | null>(null), [asks, setAsks] = useState<'codes' | 'off' | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  const look = () => send<State>('staff/second').then(setNow, (e: SendError) => setProblem(e.message));
  useEffect(() => void look(), []);
  const begin = () => void run(async () => setFresh(await save({ path: 'second', type: 'begin' })));
  const turnOn = (e: SubmitEvent) => {
    e.preventDefault();
    const { code } = values(form.current!);
    void run(async () => { setCodes((await save<{ codes: string[] }>({ path: 'second', type: 'on', code })).codes); setFresh(null); await look(); });
  };
  const withPassword = (e: SubmitEvent) => {
    e.preventDefault();
    const { password } = values(form.current!);
    void run(async () => {
      const done = await save<{ codes?: string[] }>({ path: 'second', type: asks, password });
      if (done.codes) setCodes(done.codes); else say('The second step is off');
      setAsks(null);
      await look();
    });
  };
  const wrong = message && !Object.keys(fields).length && <Note>{message}</Note>;
  return (
    <section><h2>A second step</h2>
      <p>Then your password alone does not open the desk. It also asks for six digits from an app on your phone, and nobody else has those.</p>
      {problem && <Note>{problem}</Note>}
      {codes ? <div class="dk-paper-codes">
        <p><b>Write these down now.</b> They show only once. Each opens the desk one time, when you do not have your phone. Keep them on paper, not in the phone.</p>
        <ul>{codes.map((c) => <li key={c} class="num">{c}</li>)}</ul>
        <p class="dk-links"><button class="btn" type="button" onClick={() => setCodes(null)}>I wrote them down</button><button class="btn quiet" type="button" onClick={() => attempt(() => navigator.clipboard.writeText(codes.join('\n')), 'The codes are copied')}>Copy them</button></p>
      </div> : fresh ? <form method="post" class="dk-second" ref={form} noValidate onSubmit={turnOn}>
        <Code address={fresh.address} />
        <ol class="dk-steplist">
          <li>Open an app that makes codes: Passwords on an iPhone, or Google Authenticator.</li>
          <li>Scan this square with it. Is the app on this phone? <button class="link" type="button" onClick={() => attempt(() => navigator.clipboard.writeText(fresh.key), 'The key is copied')}>Copy the key</button> and add it there by hand.</li>
          <li>Type the six digits it shows.</li>
        </ol>
        <Field label="Six digits" name="code" inputMode="numeric" autocomplete="one-time-code" maxLength={7} error={fields.code} />
        {wrong}
        <p class="dk-links"><button class="btn lime" disabled={busy}>{busy ? 'Checking' : 'Turn it on'}</button><button class="btn quiet" type="button" onClick={() => setFresh(null)}>Not now</button></p>
      </form> : now?.on ? <>
        <p><b>It is on</b>{now.since && ` since ${niceDate(now.since)}`}. You have {now.left === 1 ? '1 code' : `${now.left} codes`} left on paper.</p>
        {asks ? <form method="post" class="dk-form" ref={form} noValidate onSubmit={withPassword}>
          <Field label="Your password" name="password" type="password" autocomplete="current-password" hint={asks === 'codes' ? 'The codes you wrote down before stop working.' : undefined} error={fields.password} />
          {wrong}
          <p class="dk-links dk-wide"><button class="btn" disabled={busy}>{busy ? 'One moment' : asks === 'codes' ? 'Make new codes' : 'Turn it off'}</button><button class="btn quiet" type="button" onClick={() => setAsks(null)}>Cancel</button></p>
        </form> : <p class="dk-links"><button class="btn quiet" type="button" onClick={() => setAsks('codes')}>New codes for paper</button><button class="btn quiet" type="button" onClick={() => setAsks('off')}>Turn it off</button></p>}
      </> : now && <>{wrong}<p class="dk-links"><button class="btn" type="button" disabled={busy} onClick={begin}>{busy ? 'One moment' : 'Set it up'}</button></p></>}
    </section>
  );
}

function Code({ address }: { address: string }) {
  const code = qrCode(address);
  return <svg viewBox={`0 0 ${code.size} ${code.size}`} role="img" aria-label="The code for your app" shape-rendering="crispEdges"><path d={code.path} /></svg>;
}

interface Here { id: string; device: string; shared: boolean; since: string; seen: string; here: boolean; mine: boolean; name: string }
/** Where the desk is open. A phone that was lost, or a computer somebody forgot, is signed out from here. */
export function SignedIn({ save, owner }: { save: Save; owner: boolean }) {
  const [list, setList] = useState<Here[] | null>(null), [problem, setProblem] = useState<string | null>(null);
  const look = () => send<{ list: Here[] }>('staff/sign-ins').then((r) => setList(r.list), (e: SendError) => setProblem(e.message));
  useEffect(() => void look(), []);
  const end = (what: { id: string } | { others: true }, said: string) => attempt(async () => { await save({ path: 'sign-ins', ...what }); await look(); }, said);
  const others = list?.filter((x) => x.mine && !x.here) ?? [];
  return (
    <section><h2>Signed in now</h2>
      <p>{owner ? 'Every device where the desk is open, of everybody.' : 'Every device where your desk is open.'} A sign-in ends by itself after 12 hours.</p>
      {problem && <Note>{problem}</Note>}
      {!list && !problem && <p role="status">Looking</p>}
      {list && <ul class="dk-team">{list.map((x) => (
        <li key={x.id}><div><p><b>{x.device || 'Another device'}</b><small>{x.mine ? 'You' : x.name || 'Staff'}{x.shared && ', shared computer'}</small></p><p>{x.here ? 'This device' : `Last here ${when(x.seen).replace(/^(Today|Yesterday)/, (d) => d.toLowerCase())}`}<small>Since {when(x.since).replace(/^(Today|Yesterday)/, (d) => d.toLowerCase())}</small></p>
          {!x.here && <button class="btn small quiet" type="button" aria-label={`Sign out ${x.mine ? 'your' : `${x.name}'s`} ${x.device || 'other device'}`} onClick={() => end({ id: x.id }, 'It is signed out')}>Sign out</button>}</div></li>
      ))}</ul>}
      {others.length > 1 && <p class="dk-links"><button class="btn quiet" type="button" onClick={() => end({ others: true }, 'Only this device is left')}>Sign out everywhere else</button></p>}
    </section>
  );
}
