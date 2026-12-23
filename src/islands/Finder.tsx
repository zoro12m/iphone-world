import { useEffect, useId, useMemo, useRef, useState } from 'preact/hooks';
import { find, meaning } from '~/client/find';
import { send } from '~/client/send';
import type { Answer } from '~/pages/api/find';
import './finder.css';

let list: Promise<Answer[]> | null = null;
const answers = () => (list ??= send<Answer[]>('find').catch((): Answer[] => { list = null; return []; }));

/**
 * "Ask iPhone World": one box for products, repair prices, trade-in values and help.
 * Without scripts it is a normal search form for the shop.
 */
export default function Finder({ big = false, hint = 'Ask for a phone, a repair or a price' }: { big?: boolean; hint?: string }) {
  const id = useId();
  const [text, setText] = useState('');
  const [all, setAll] = useState<Answer[]>([]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLFormElement>(null);
  const found = useMemo(() => find(all, text), [all, text]);
  const load = () => void answers().then(setAll);

  useEffect(() => {
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!found.length) return;
      e.preventDefault();
      setOpen(true);
      const next = at + (e.key === 'ArrowDown' ? 1 : -1);
      setAt(next < 0 ? found.length - 1 : next % found.length);
    }
    if (e.key === 'Enter' && open && found[at]) {
      e.preventDefault();
      location.href = found[at].h;
    }
  };

  // Asked without choosing an answer: a repair or trade-in question goes to its page, the rest to the shop.
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const best = found[0];
    location.href = best && best.t !== 'Products' ? best.h : `/shop${text.trim() ? `?${new URLSearchParams({ q: meaning(text) })}` : ''}`;
  };

  const show = open && text.trim().length > 0 && all.length > 0;
  // On a phone the keyboard covers the lower half of the screen, so the box moves up to make room for the answers.
  useEffect(() => {
    const list = show && big && box.current?.querySelector('[role=listbox]');
    if (list && list.getBoundingClientRect().bottom > (visualViewport?.height ?? innerHeight))
      box.current!.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [show]);
  // Kept in the order they were found, each heading once.
  const headings = [...new Set(found.map((a) => a.t))];
  return (
    <form class={big ? 'finder big' : 'finder'} action="/shop" role="search" ref={box} onSubmit={submit} onFocusOut={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <svg class="finder-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg>
      <input
        type="search" name="q" placeholder={hint} aria-label="Ask iPhone World" autocomplete="off" enterkeyhint="search" value={text}
        role="combobox" list={undefined} aria-expanded={show} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={show && at >= 0 ? `${id}-${at}` : undefined}
        onFocus={() => { load(); setOpen(true); }} onKeyDown={key}
        onInput={(e) => { load(); setText((e.target as HTMLInputElement).value); setAt(-1); setOpen(true); }}
      />
      {big && <button class="btn">Ask</button>}
      <div class="finder-list" id={`${id}-list`} role="listbox" aria-label="Answers" hidden={!show || !found.length}>
        {headings.map((t) => (
          <div role="group" aria-label={t} key={t}>
            <p aria-hidden="true">{t}</p>
            {found.map((a, i) => a.t === t && (
              <a role="option" id={`${id}-${i}`} href={a.h} key={a.h} aria-selected={i === at} tabIndex={-1} onPointerMove={() => setAt(i)}>
                {a.i ? <img src={a.i} alt="" width="44" height="44" /> : <span class="finder-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={marks[a.t]} /></svg></span>}
                <span><b>{a.n}</b><small>{a.d}</small></span>
              </a>
            ))}
          </div>
        ))}
      </div>
      {show && !found.length && <p class="finder-none" role="status">Nothing by that name. <a class="link" href="/contact">Ask us instead</a></p>}
    </form>
  );
}

const marks: Record<Answer['t'], string> = {
  Products: 'M7 3h10v18H7z',
  Repairs: 'M14.700 6.300a4.300 4.300 0 0 0-5.800 5.300l-5.600 5.600a1.900 1.900 0 0 0 2.700 2.700l5.600-5.600a4.300 4.300 0 0 0 5.300-5.800l-2.500 2.500-2.200-.600-.600-2.200Z',
  'Trade in': 'M4 9h15l-4-4M20 15H5l4 4',
  Help: 'M9.300 9.200a2.800 2.800 0 1 1 4 2.600c-.900.500-1.300 1-1.300 2M12 17.300v.200',
};
