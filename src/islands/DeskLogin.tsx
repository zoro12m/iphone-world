import { useLayoutEffect, useState } from 'preact/hooks';
import { send } from '~/client/send';
import { Mark } from './Desk';
import { Field, Ico, Note, useSubmit, values } from './ui';

export default function Login({ onIn, again = false }: { onIn(): void; again?: boolean }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [seen, setSeen] = useState(false);
  useLayoutEffect(() => { form.current?.querySelector('input')?.focus(); }, []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await send('staff/login', { email: v.email.trim(), password: v.password });
      onIn();
    });
  };
  return (
    <div class="dk-door">
      <div class="dk-door-in">
        <a class="dk-door-logo" href="/" aria-label="iPhone World, home"><Mark /></a>
        <form method="post" ref={form} noValidate onSubmit={submit}>
          <h1>{again ? 'Sign in again' : 'Staff sign in'}</h1>
          <p class="soft">{again ? 'You were signed out. What you wrote is still here, and you can save it after this.' : 'Orders, repairs, stock and prices of the shop.'}</p>
          <Field label="Email" name="email" type="email" autocomplete="username" error={fields.email} required />
          <div class="dk-secret">
            <Field label="Password" name="password" type={seen ? 'text' : 'password'} autocomplete="current-password" error={fields.password} required />
            <button type="button" aria-pressed={seen ? 'true' : 'false'} aria-label="Show the password" onClick={() => setSeen(!seen)}><Ico name="eye" /></button>
          </div>
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <button class="btn lime wide" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
        </form>
        <p class="soft">Forgot your password? The owner can give you a new one under Settings.</p>
      </div>
      <div class="dk-door-photo" aria-hidden="true"><img src="/photos/site-repair.webp" srcset="/photos/site-repair-500.webp 500w, /photos/site-repair.webp 1600w" sizes="(max-width: 900px) 100vw, 55vw" alt="" /></div>
    </div>
  );
}
