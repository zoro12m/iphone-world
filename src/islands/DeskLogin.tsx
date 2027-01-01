import { useLayoutEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { Mark } from './Logo';
import Room from './DeskLamp';
import { Field, Ico, Note, useSubmit, values } from './ui';

/** Whether this browser belongs to everybody. The desk signs out by itself there: see `Desk.tsx`. */
export const SHARED = 'dk-shared';

export default function Login({ onIn, again = false, idle = false }: { onIn(): void; again?: boolean; /** The desk was left alone on a shared computer. */ idle?: boolean }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [seen, setSeen] = useState(false);
  const [caps, setCaps] = useState(false);
  const [refused, setRefused] = useState(0);
  /** The password was right, and whoever it belongs to has a second step. */
  const [second, setSecond] = useState(false);
  const [shared] = useState(() => { try { return localStorage.getItem(SHARED) === '1'; } catch { return false; } });
  useLayoutEffect(() => { form.current?.querySelector<HTMLInputElement>(second ? '[name=code]' : 'input')?.focus({ preventScroll: true }); }, [second]);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      try {
        const done = await send<{ second?: boolean; left?: number }>('staff/login', { email: v.email.trim(), password: v.password, code: v.code ?? '', shared: v.shared === 'on' });
        if (done.second) { setSecond(true); return; }
        try { if (v.shared === 'on') localStorage.setItem(SHARED, '1'); else localStorage.removeItem(SHARED); } catch { /* The server ends it after half an hour as well. */ }
        if (done.left !== undefined) alert(done.left ? `That code from paper is used up. You have ${done.left} left.` : 'That was your last code from paper. Make new ones under Settings, Your sign-in.');
      } catch (no) {
        setRefused((n) => n + 1);
        throw no;
      }
      onIn();
    });
  };
  // Capitals are the most common reason why a password that is right does not work, and nobody sees them behind the dots.
  const look = (e: KeyboardEvent) => setCaps(e.getModifierState?.('CapsLock') ?? false);
  return (
    <Room lit={again} refused={refused}>
      <a class="dk-door-logo" href="/" aria-label="iPhone World, home"><Mark /></a>
      <form method="post" ref={form} noValidate onSubmit={submit} onKeyDown={look} onKeyUp={look}>
        <h1>{again ? 'Sign in again' : 'Staff sign in'}</h1>
        {again && <p>You were signed out. What you wrote is still here, and you can save it after this.</p>}
        {idle && !again && <p>Nobody touched this shared computer for 20 minutes, so the desk signed out.</p>}
        <div class="dk-first" hidden={second}>
        <Field label="Email" name="email" type="email" autocomplete="username" error={fields.email} required />
        <div class="dk-secret">
          <Field label="Password" name="password" type={seen ? 'text' : 'password'} autocomplete="current-password" error={fields.password} hint={caps ? 'Caps Lock is on.' : undefined} required />
          <button type="button" aria-pressed={seen ? 'true' : 'false'} aria-label="Show the password" onClick={() => setSeen(!seen)}><Ico name="eye" /></button>
        </div>
        <label class="dk-check"><input type="checkbox" name="shared" defaultChecked={shared} />Others use this computer too</label>
        </div>
        {second && <><Field label="Six digits from your app" name="code" inputMode="numeric" autocomplete="one-time-code" maxLength={12} hint="Without your phone, type one of your codes from paper." error={fields.code} />
          <button class="link" type="button" onClick={() => setSecond(false)}>Use another account</button></>}
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <button class="btn lime wide" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
      </form>
      <p>Forgot your password? The owner can give you a new one under Settings.</p>
    </Room>
  );
}
