import { useLayoutEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { Mark } from './Desk';
import Room from './DeskLamp';
import { Field, Ico, Note, useSubmit, values } from './ui';

export default function Login({ onIn, again = false }: { onIn(): void; again?: boolean }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [seen, setSeen] = useState(false);
  const [caps, setCaps] = useState(false);
  const [refused, setRefused] = useState(0);
  useLayoutEffect(() => { form.current?.querySelector('input')?.focus({ preventScroll: true }); }, []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      try {
        await send('staff/login', { email: v.email.trim(), password: v.password });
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
        <Field label="Email" name="email" type="email" autocomplete="username" error={fields.email} required />
        <div class="dk-secret">
          <Field label="Password" name="password" type={seen ? 'text' : 'password'} autocomplete="current-password" error={fields.password} hint={caps ? 'Caps Lock is on.' : undefined} required />
          <button type="button" aria-pressed={seen ? 'true' : 'false'} aria-label="Show the password" onClick={() => setSeen(!seen)}><Ico name="eye" /></button>
        </div>
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <button class="btn lime wide" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
      </form>
      <p>Forgot your password? The owner can give you a new one under Settings.</p>
    </Room>
  );
}
