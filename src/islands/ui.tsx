import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { icons, type IconName } from '~/config/icons';
import { fullNumber } from '~/lib/phone';

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children?: ComponentChildren;
  area?: boolean;
} & Omit<JSX.IntrinsicElements['input'], 'children' | 'label'>;

/** A labelled input, select (when it has children) or textarea, with its error read out by screen readers. */
export function Field({ label, error, hint, children, area, ...rest }: FieldProps) {
  const id = useId();
  const props = { ...rest, 'aria-invalid': error ? ('true' as const) : undefined, 'aria-describedby': error || hint ? id : undefined };
  return (
    <label class="field">
      <span>{label}</span>
      {children ? <select {...(props as JSX.IntrinsicElements['select'])}>{children}</select> : area ? <textarea {...(props as JSX.IntrinsicElements['textarea'])} /> : <input {...(props as JSX.IntrinsicElements['input'])} />}
      {(error || hint) && <span id={id} class={error ? 'error' : 'hint'}>{error ?? hint}</span>}
    </label>
  );
}

export const Ico = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />
);

/** A WhatsApp chat with a customer, with the first words already written. */
export const chat = (phone: string, text: string) => `https://wa.me/${fullNumber(phone)}?text=${encodeURIComponent(text)}`;

export const Note = ({ children }: { children: ComponentChildren }) => <p class="notice bad" role="alert">{children}</p>;

/** Counts from the old number to the new one, so a price change is noticed. */
export function useCount(target: number, ms = 420): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (from.current === target) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    const base = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const value = Math.round(base + (target - base) * (1 - (1 - t) ** 4));
      from.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

interface FormState {
  busy: boolean;
  message: string | null;
  fields: Record<string, string>;
}

/** The error a control belongs to, where the two have different names. */
const errorOf: Record<string, string> = { zone: 'zone_id', service: 'services', other: 'model', otherStorage: 'storage' };

/** Runs a submit, keeps the errors, and moves focus to the first field that needs attention. */
export function useSubmit() {
  const [state, set] = useState<FormState>({ busy: false, message: null, fields: {} });
  const form = useRef<HTMLFormElement>(null);
  // An error leaves as soon as its field is changed, not only at the next submit.
  useEffect(() => {
    const el = form.current;
    if (!el || !Object.keys(state.fields).length) return;
    const clear = (e: Event) => {
      const { name } = e.target as HTMLInputElement;
      const key = errorOf[name] ?? name;
      set((s) => {
        if (!s.fields[key]) return s;
        const { [key]: _gone, ...fields } = s.fields;
        return { ...s, fields, message: Object.keys(fields).length ? s.message : null };
      });
    };
    el.addEventListener('input', clear);
    return () => el.removeEventListener('input', clear);
  }, [state.fields]);
  /** Where the cursor was when the form was sent, until its answer has been shown. */
  const from = useRef<Element | null | undefined>(undefined);
  // The cursor goes to the first mistake in the same moment it is shown. Whoever is typing in another field by then keeps it there:
  // otherwise the next digit lands in the wrong one.
  useLayoutEffect(() => {
    if (state.busy || from.current === undefined) return;
    const now = document.activeElement, moved = now !== from.current && now?.matches('input, textarea, select');
    from.current = undefined;
    if (!moved) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  const run = async (work: () => Promise<void>) => {
    if (state.busy) return;
    // What a browser cannot read as a number or a day arrives as an empty box, and an empty box often means something: no old price, no limit.
    const odd = [...(form.current?.querySelectorAll('input') ?? [])].find((i) => i.validity.badInput);
    if (odd) {
      const text = odd.type === 'number' ? 'Enter a number.' : 'Fill in the whole date.';
      set({ busy: false, message: text, fields: odd.name ? { [odd.name]: text } : {} });
      odd.focus();
      return;
    }
    from.current = document.activeElement;
    set({ busy: true, message: null, fields: {} });
    try {
      await work();
      set({ busy: false, message: null, fields: {} });
    } catch (error) {
      const e = error instanceof SendError ? error : new SendError('Something went wrong. Try again.', 'unknown');
      if (!(error instanceof SendError)) console.error(error);
      set({ busy: false, message: Object.keys(e.fields).length > 1 ? 'Check the fields marked in red.' : e.message, fields: e.fields });
    }
  };
  return { ...state, form, run };
}

export const values = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;
export const niceDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00` : iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' });
export const niceTime = (iso: string) => `${niceDate(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
