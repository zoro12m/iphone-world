import type { AuthError, GoTrueClient } from '@supabase/auth-js';
import { useEffect, useRef, useState } from 'preact/hooks';
import { accessToken, authClient, hasSession, type AuthConfig } from '~/client/auth';
import { send, SendError } from '~/client/send';
import { wave, type Side } from '~/client/wave';
import { statusText } from '~/config/services';
import { money } from '~/lib/money';
import { Field, Ico, niceDate, Note, useSubmit, values } from './ui';
import './account.css';

type Mode = 'in' | 'up' | 'reset' | 'new';
interface Activity { kind: 'order' | 'repair' | 'trade_in'; number: string; status: string; created_at: string; title: string; total?: number; has_price_on_request?: boolean }

const kinds = { order: 'Order', repair: 'Repair', trade_in: 'Trade-in' };
const phoneSized = () => matchMedia('(max-width: 820px)').matches;

function explain(e: AuthError): SendError {
  const text: Record<string, string> = {
    invalid_credentials: 'That email and password do not match.',
    email_not_confirmed: 'Open the link we emailed you first, then sign in.',
    user_already_exists: 'You already have an account with this email. Sign in instead.',
    weak_password: 'Choose a longer password, at least 8 characters.',
    same_password: 'Choose a password you have not used here before.',
    over_email_send_rate_limit: 'We have sent too many emails just now. Try again in an hour.',
    over_request_rate_limit: 'Too many tries. Wait a minute, then try again.',
    email_address_invalid: 'Check the email address.',
  };
  return new SendError(text[e.code ?? ''] ?? (e.name === 'AuthRetryableFetchError' ? 'No connection. Check your internet, then try again.' : 'That did not work. Try again in a minute.'), e.code ?? 'auth');
}

export default function Account({ auth }: { auth: AuthConfig | null }) {
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [checking, setChecking] = useState(Boolean(auth));
  const [mode, setMode] = useState<Mode>('in');

  useEffect(() => {
    if (!auth) return;
    let stop = () => {};
    // Skip the library for people who have never signed in, unless they came back from an email link.
    if (!hasSession() && !/[?&#](code|error|access_token)=/.test(location.href)) return setChecking(false);
    void authClient(auth).then(async (client) => {
      const { data } = client.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') setMode('new');
        if (event === 'SIGNED_OUT') setUser(null);
      });
      stop = () => data.subscription.unsubscribe();
      const { data: s } = await client.getSession();
      if (s.session) setUser({ email: s.session.user.email ?? '', name: String(s.session.user.user_metadata?.name ?? '') });
      setChecking(false);
    }).catch(() => setChecking(false));
    return () => stop();
  }, []);

  if (!auth) {
    return (
      <div class="ac-off">
        <h1>Accounts open soon</h1>
        <p>You do not need one to buy, book or trade in. Use your reference to follow anything you have with us.</p>
        <a class="btn" href="/track">Track an order or repair</a>
      </div>
    );
  }
  if (checking) return <div class="ac-off" aria-busy="true"><p class="soft">Opening your account</p></div>;
  if (user && mode !== 'new') return <Home auth={auth} user={user} onOut={() => setUser(null)} />;
  return <Door auth={auth} mode={mode} setMode={setMode} onIn={setUser} />;
}

function Door({ auth, mode, setMode, onIn }: { auth: AuthConfig; mode: Mode; setMode(m: Mode): void; onIn(u: { email: string; name: string }): void }) {
  const card = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const move = useRef<ReturnType<typeof wave> | null>(null);
  const moving = useRef(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  const up = mode === 'up';

  useEffect(() => {
    const side = (): Side => (phoneSized() ? 'top' : 'end');
    move.current = wave(card.current!, path.current!, side());
  }, []);

  const flip = async () => {
    if (moving.current) return;
    moving.current = true;
    card.current!.dataset.moving = 'true';
    setNotice(null);
    const to: Mode = up ? 'in' : 'up';
    await move.current!(phoneSized() ? 'top' : to === 'up' ? 'start' : 'end', () => {
      setMode(to);
      delete card.current!.dataset.moving;
    });
    moving.current = false;
  };

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    setNotice(null);
    void run(async () => {
      const wrong: Record<string, string> = {};
      if (mode !== 'new' && !/^\S+@\S+\.\S+$/.test(v.email)) wrong.email = 'Check the email address.';
      if (mode !== 'reset' && (v.password ?? '').length < (mode === 'in' ? 1 : 8)) wrong.password = mode === 'in' ? 'Enter your password.' : 'Use at least 8 characters.';
      if (up && !v.name.trim()) wrong.name = 'Enter your name.';
      const first = Object.values(wrong)[0];
      if (first) throw new SendError(first, 'invalid', wrong);
      const client: GoTrueClient = await authClient(auth).catch(() => { throw new SendError('No connection. Check your internet, then try again.', 'offline'); });
      const back = `${location.origin}/account`;
      if (mode === 'in') {
        const { data, error } = await client.signInWithPassword({ email: v.email, password: v.password });
        if (error) throw explain(error);
        onIn({ email: data.user.email ?? '', name: String(data.user.user_metadata?.name ?? '') });
      } else if (up) {
        const { data, error } = await client.signUp({ email: v.email, password: v.password, options: { data: { name: v.name.trim() }, emailRedirectTo: back } });
        if (error) throw explain(error);
        if (data.session) onIn({ email: v.email, name: v.name.trim() });
        else setNotice(`We sent a link to ${v.email}. Open it to finish.`);
      } else if (mode === 'reset') {
        const { error } = await client.resetPasswordForEmail(v.email, { redirectTo: back });
        if (error) throw explain(error);
        setNotice(`If ${v.email} has an account, a link is on its way to it.`);
      } else {
        const { data, error } = await client.updateUser({ password: v.password });
        if (error) throw explain(error);
        setMode('in');
        onIn({ email: data.user.email ?? '', name: String(data.user.user_metadata?.name ?? '') });
      }
    });
  };

  const title = { in: 'Sign in', up: 'Create account', reset: 'Reset your password', new: 'Choose a new password' }[mode];
  const action = { in: 'Sign in', up: 'Create account', reset: 'Email me a link', new: 'Save password' }[mode];
  return (
    <div class="door" ref={card} data-mode={up ? 'up' : 'in'}>
      <form method="post" key={mode} onSubmit={submit} ref={form} noValidate>
        <h1>{title}</h1>
        {up && <Field label="Name" name="name" autocomplete="name" error={fields.name} required />}
        {mode !== 'new' && <Field label="Email" name="email" type="email" autocomplete="email" error={fields.email} required />}
        {mode !== 'reset' && <div class="secret"><Field label="Password" name="password" type={seen ? 'text' : 'password'} autocomplete={mode === 'in' ? 'current-password' : 'new-password'} hint={mode === 'in' ? undefined : 'At least 8 characters.'} error={fields.password} required /><button type="button" aria-pressed={seen ? 'true' : 'false'} aria-label="Show the password" onClick={() => setSeen(!seen)}><Ico name="eye" /></button></div>}
        {notice && <p class="notice good" role="status">{notice}</p>}
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <button class="btn wide" disabled={busy}>{busy ? 'One moment' : action}</button>
        {mode === 'in' && <button class="link" type="button" onClick={() => setMode('reset')}>I forgot my password</button>}
        {mode === 'reset' && <button class="link" type="button" onClick={() => setMode('in')}>Back to sign in</button>}
      </form>
      <svg class="door-wave" preserveAspectRatio="none" aria-hidden="true"><path ref={path} /></svg>
      <div class="door-side">
        <p class="door-hi" key={`hi-${up}`}>{up ? 'Hello, friend' : 'Welcome back'}</p>
        <p key={`p-${up}`}>{up ? 'Already have an account?' : 'New here? Keep your orders and repairs in one place.'}</p>
        <button class="btn" type="button" onClick={flip}>{up ? 'Sign in' : 'Create account'}</button>
      </div>
    </div>
  );
}

function Home({ auth, user, onOut }: { auth: AuthConfig; user: { email: string; name: string }; onOut(): void }) {
  const [list, setList] = useState<Activity[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    setError(null);
    try {
      setList(await send<Activity[]>('activity', undefined, await accessToken(auth)));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => void load(), []);
  const [asks, setAsks] = useState(false), [told, setTold] = useState<string | null>(null), { busy, message, run } = useSubmit();
  /** `global` ends it on every device they ever signed in on. */
  const out = async (scope: 'local' | 'global' = 'local') => {
    const { error } = await (await authClient(auth)).signOut({ scope });
    if (error && scope === 'global') throw explain(error);
    onOut();
  };
  const mine = () => void run(async () => {
    const data = await send<object>('account', undefined, await accessToken(auth));
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: 'iphone-world-my-data.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    setTold('The file is in your downloads.');
  });
  const forget = () => void run(async () => {
    await send('account', { sure: true }, await accessToken(auth));
    await (await authClient(auth)).signOut({ scope: 'local' }).catch(() => {});
    onOut();
  });
  return (
    <div class="home">
      <header><div><h1>{user.name ? `Hi, ${user.name.split(' ')[0]}` : 'Your account'}</h1><p class="soft">{user.email}</p></div><button class="btn quiet" type="button" onClick={() => void out()}>Sign out</button></header>
      {error && <div class="home-err"><Note>{error}</Note><button class="btn small" type="button" onClick={load}>Try again</button></div>}
      {!list && !error && <p class="soft" role="status">Loading your orders and repairs</p>}
      {list?.length === 0 && (
        <div class="home-none"><h2>Nothing here yet</h2><p>Orders, repairs and trade-ins you make while signed in show up here.</p><a class="btn" href="/shop">Go to the shop</a><a class="btn quiet" href="/repair">Book a repair</a></div>
      )}
      {list && list.length > 0 && (
        <ul>
          {list.map((a, i) => (
            <li key={a.number} style={{ '--i': Math.min(i, 8) }}>
              <a href={`/track?ref=${a.number}`}><b>{a.title}</b><span class="soft">{kinds[a.kind]} <span class="num">{a.number}</span>, {niceDate(a.created_at)}</span><span class="state">{statusText[a.status] ?? a.status}</span><strong class="num">{a.has_price_on_request ? 'Price to agree' : a.total != null ? money(Number(a.total)) : ''}</strong></a>
            </li>
          ))}
        </ul>
      )}
      <details class="home-own"><summary><h2>Your details and sign-in</h2></summary>
        <div>
          <p><button class="link" type="button" disabled={busy} onClick={mine}>Download what we keep about you</button><span class="soft">Your orders, repairs and trade-ins, as a file.</span></p>
          <p><button class="link" type="button" disabled={busy} onClick={() => void run(() => out('global'))}>Sign out everywhere</button><span class="soft">Also on a phone or computer you do not have any more.</span></p>
          {!asks ? <p><button class="link" type="button" onClick={() => setAsks(true)}>Delete your account</button><span class="soft">For good.</span></p>
            : <div class="home-sure"><p><b>Delete your account for good?</b> Your email and your sign-in go away, and so do your name, number and address on everything that is finished. What you still have open with us stays until it is done, and you can follow it with its reference.</p>
              <p><button class="btn" type="button" disabled={busy} onClick={forget}>{busy ? 'One moment' : 'Delete it'}</button><button class="btn quiet" type="button" onClick={() => setAsks(false)}>Keep it</button></p></div>}
          {told && <p class="notice good" role="status">{told}</p>}
          {message && <Note>{message}</Note>}
        </div>
      </details>
    </div>
  );
}
