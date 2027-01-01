import type { ComponentChildren, JSX } from 'preact';
import type { RefObject } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { icons, type IconName } from '~/config/icons';
import { fullNumber, phoneProblem, tidyPhone } from '~/lib/phone';

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children?: ComponentChildren;
  area?: boolean;
  'data-number'?: boolean;
  /** The id of a list of words to choose from. */
  list?: string;
} & Omit<JSX.IntrinsicElements['input'], 'children' | 'label'>;

/** A labelled input, select (when it has children) or textarea, with its error read out by screen readers. */
export function Field({ label, error, hint, children, area, ...rest }: FieldProps) {
  const id = useId(), list = useRef<HTMLSelectElement>(null);
  // A list begins with its first choice by itself. This one begins with what was saved.
  useLayoutEffect(() => { if (list.current && rest.defaultValue != null) list.current.value = String(rest.defaultValue); }, []);
  const props = { ...rest, 'aria-invalid': error ? ('true' as const) : undefined, 'aria-describedby': error || hint ? id : undefined };
  return (
    <label class="field">
      <span>{label}</span>
      {children ? <select ref={list} {...({ ...props, defaultValue: undefined } as JSX.IntrinsicElements['select'])}>{children}</select> : area ? <textarea {...(props as JSX.IntrinsicElements['textarea'])} /> : <input {...(props as JSX.IntrinsicElements['input'])} />}
      {(error || hint) && <span id={id} class={error ? 'error' : 'hint'}>{error ?? hint}</span>}
    </label>
  );
}

/** The number of a customer, checked the same way in every form. */
export const PhoneField = (props: Partial<FieldProps>) => <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" placeholder="70 123 456" required data-number {...props} />;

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
      // A moment later: a box to tick tells about a tap twice, and drawing the form again in between put it back as it was.
      setTimeout(() => set((s) => {
        if (!s.fields[key]) return s;
        const { [key]: _gone, ...fields } = s.fields;
        return { ...s, fields, message: Object.keys(fields).length ? s.message : null };
      }));
    };
    el.addEventListener('input', clear);
    return () => el.removeEventListener('input', clear);
  }, [state.fields]);
  // A number nobody can call is said as soon as the next field is reached, not after everything else is filled in. Never on the way to a button:
  // the line that comes up would push it away from under the finger.
  useEffect(() => {
    const el = form.current;
    if (!el) return;
    const left = (e: FocusEvent) => {
      const box = e.target as HTMLInputElement, to = e.relatedTarget as Element | null;
      if (!box.matches('[data-number]') || !box.value.trim()) return;
      // Digits everybody can read, so they see what we will call.
      if (tidyPhone(box.value) !== box.value) { box.value = tidyPhone(box.value); box.dispatchEvent(new Event('input', { bubbles: true })); }
      if (!to?.matches('input, textarea, select')) return;
      const problem = phoneProblem(box.value);
      // After the line above has been heard, which takes the old mistake away.
      if (problem) setTimeout(() => set((s) => ({ ...s, fields: { ...s.fields, [box.name]: problem } })));
    };
    el.addEventListener('focusout', left);
    return () => el.removeEventListener('focusout', left);
  });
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

/** Everything that is missing, said at once and before anything is sent. The server checks all of it again. */
export function need(missing: Record<string, string | null | false | undefined>) {
  const wrong = Object.fromEntries(Object.entries(missing).filter(([, text]) => text)) as Record<string, string>, [first] = Object.values(wrong);
  if (first) throw new SendError(first, 'check_fields', wrong);
}
/** Who it is, in every form the same words. */
export const who = (v: Record<string, string>) => ({ name: v.name.trim().length < 2 && 'Enter your name.', phone: phoneProblem(v.phone) });

/**
 * What somebody typed is still there when the page is loaded again, or when they come back from another one. In this tab only, and gone when it was sent.
 * `start` fills what is empty and was never typed. What is in a field already always wins.
 */
export function useKept(form: RefObject<HTMLFormElement | null>, name: string, fields: string[], when: unknown[] = [], start: Partial<Record<string, string>> = {}) {
  const slot = `iw-form-${name}`;
  const had = (): Record<string, string> => { try { return JSON.parse(sessionStorage.getItem(slot) ?? '{}') ?? {}; } catch { return {}; } };
  useLayoutEffect(() => {
    const el = form.current;
    if (!el) return;
    const box = (n: string) => el.elements.namedItem(n) as HTMLInputElement | null, before = had();
    for (const n of fields) { const b = box(n), text = before[n] ?? start[n]; if (b && !b.value && text) b.value = text; }
    const keep = (e: Event) => {
      const { name: n, value } = e.target as HTMLInputElement;
      if (fields.includes(n)) try { sessionStorage.setItem(slot, JSON.stringify({ ...had(), [n]: value })); } catch { /* Storage switched off: it lives as long as the page. */ }
    };
    el.addEventListener('input', keep);
    return () => el.removeEventListener('input', keep);
  }, when);
  return () => { try { sessionStorage.removeItem(slot); } catch { /* Nothing was kept. */ } };
}

/**
 * A value somebody can change, which follows what the shop has until they do. What was typed always wins: also when a colleague changes it in between, and when somebody
 * begins to type while the page is still being drawn.
 */
export function useFollow<T>(now: T) {
  const [value, set] = useState(now), was = useRef(now);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = now;
    if (before !== now) set((v) => (v === before ? now : v));
  }, [now]);
  return [value, set] as const;
}

export const values = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;
/** "Fri 1 January", and with its year as soon as that is another one: a warranty until 1 January is not over tomorrow. */
export const niceDate = (iso: string) => { const d = new Date(iso.length === 10 ? `${iso}T12:00` : iso); return d.toLocaleDateString('en-GB', d.getFullYear() === new Date().getFullYear() ? { weekday: 'short', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }); };
export const niceTime = (iso: string) => `${niceDate(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
