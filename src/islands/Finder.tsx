import { useEffect, useId, useMemo, useRef, useState } from 'preact/hooks';
import { find } from '~/client/find';
import { countSearch } from '~/client/count';
import { dropSearches, keepSearch, mySearches } from '~/client/mine';
import { myPhone } from '~/client/phone';
import { send } from '~/client/send';
import { whatsappLink } from '~/config/shop';
import { teach } from '~/lib/words';
import type { Answer } from '~/pages/api/find';
import './finder.css';

let list: Promise<Answer[]> | null = null;
const answers = () => (list ??= send<Answer[]>('find').catch((): Answer[] => { list = null; return []; }));
/** The reference of an order, a repair or a trade-in: it has a page of its own. */
const reference = /^\s*(iw|rp|ti)[\s-]?([a-z0-9]{4,8})\s*$/i;

/**
 * "Ask iPhone World": one box for products, repair prices, trade-in values and help.
 * Without scripts it is a normal search form for the shop.
 */
/** The letters somebody typed stand out in the answers, so they see why each one is there. */
function Marked({ name, typed }: { name: string; typed: string }) {
  const words = typed.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 || /\d/.test(w)).sort((a, b) => b.length - a.length).slice(0, 8);
  if (!words.length) return <>{name}</>;
  return <>{name.split(new RegExp(`(?<![\\p{L}\\p{N}])(${words.join('|')})`, 'giu')).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}

/** `words`: what the owner taught the search. */
export default function Finder({ whatsapp, words = '' }: { whatsapp: string | null; words?: string }) {
  const id = useId();
  teach(words);
  const [past, setPast] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [all, setAll] = useState<Answer[]>([]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const ref = reference.exec(text);
  const result = useMemo(() => find(all, text, myPhone()), [all, text]);
  const found = ref ? [{ t: 'Help', n: `Track ${`${ref[1]}-${ref[2]}`.toUpperCase()}`, d: 'See where it is', h: `/track?ref=${`${ref[1]}-${ref[2]}`.toUpperCase()}`, k: '' } as Answer] : result.list;
  const load = () => void answers().then(setAll);
  const inShop = `/shop${text.trim() ? `?${new URLSearchParams({ q: text.trim() })}` : ''}`;

  useEffect(() => {
    // On a slow connection people type before this has loaded. Their words are in the box already, so they get their answers too.
    const early = input.current?.value;
    if (early) {
      load();
      setText(early);
      setOpen(document.activeElement === input.current);
    }
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  // Which words had no answer tells the shop what people look for and do not find. What only came close counts as one of them.
  useEffect(() => { if (all.length && !ref) countSearch(result.words, found.length > 0 && !result.close); }, [text, found]);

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
      if (!ref) keepSearch(text);
      location.href = found[at].h;
    }
  };

  // Asked without choosing an answer: a repair or trade-in question goes to its page, the rest to the shop.
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const best = found[0];
    if (!ref) keepSearch(text);
    location.href = best && best.t !== 'Products' ? best.h : inShop;
  };

  const show = open && text.trim().length > 0 && all.length > 0;
  // Kept in the order they were found, each heading once.
  const headings = [...new Set(found.map((a) => a.t))];
  const wanted = text.trim();
  const chat = whatsappLink({ whatsapp }, `Hello iPhone World, do you have this: ${wanted}?`);
  const ask = chat ? <a class="link" href={chat} target="_blank" rel="noopener">Ask us on WhatsApp</a> : <a class="link" href={`/contact?${new URLSearchParams({ about: `Do you have this: ${wanted}?` })}`}>Ask us for it</a>;
  return (
    <form class="finder" action="/shop" role="search" ref={box} onSubmit={submit} onFocusOut={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <svg class="finder-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg>
      <input
        ref={input} type="search" name="q" placeholder="Ask for a phone, a repair or a price" aria-label="Ask iPhone World" autocomplete="off" enterkeyhint="search" maxLength={120} value={text}
        role="combobox" list={undefined} aria-expanded={show && found.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={show && at >= 0 ? `${id}-${at}` : undefined}
        onFocus={() => { load(); setPast(mySearches()); setOpen(true); }} onKeyDown={key}
        onInput={(e) => { load(); setText((e.target as HTMLInputElement).value); setAt(-1); setOpen(true); }}
      />
      {open && !wanted && past.length > 0 && (
        <div class="finder-box finder-past"><p>You looked for<button class="link" type="button" onClick={() => { dropSearches(); setPast([]); input.current?.focus(); }}>Clear</button></p>
          <ul>{past.map((t) => <li key={t}><button type="button" onClick={() => { load(); setText(t); setAt(-1); input.current?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg>{t}</button></li>)}</ul></div>
      )}
      <div class="finder-box" hidden={!show || !found.length}>
        {(result.instead || result.close) && !ref && <p class="finder-note" role="status">{result.close ? <>Not everything you asked for is here. {ask}</> : <>Showing <b>{result.instead}</b></>}</p>}
        <div class="finder-list" id={`${id}-list`} role="listbox" aria-label="Answers">
          {headings.map((t) => (
            <div role="group" aria-label={t} key={t}>
              <p aria-hidden="true">{t}</p>
              {found.map((a, i) => a.t === t && (
                <a role="option" id={`${id}-${i}`} href={a.h} key={a.h} aria-selected={i === at} tabIndex={-1} onPointerMove={() => setAt(i)} onClick={() => { if (!ref) keepSearch(text); }}>
                  {a.i ? <img src={a.i} alt="" width="44" height="44" /> : <span class="finder-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={marks[a.t]} /></svg></span>}
                  <span><b><Marked name={a.n} typed={text} /></b><small>{a.d}</small></span>
                </a>
              ))}
            </div>
          ))}
        </div>
        {result.more && !ref && <a class="finder-all" href={inShop}>See everything in the shop</a>}
      </div>
      {show && !found.length && <p class="finder-none" role="status">We have nothing called “{wanted.slice(0, 40)}” today. {ask}</p>}
    </form>
  );
}

const marks: Record<Answer['t'], string> = {
  Products: 'M7 3h10v18H7z',
  Repairs: 'M14.700 6.300a4.300 4.300 0 0 0-5.800 5.300l-5.600 5.600a1.900 1.900 0 0 0 2.700 2.700l5.600-5.600a4.300 4.300 0 0 0 5.300-5.800l-2.500 2.500-2.200-.600-.600-2.200Z',
  'Trade in': 'M4 9h15l-4-4M20 15H5l4 4',
  Help: 'M9.300 9.200a2.800 2.800 0 1 1 4 2.600c-.900.500-1.300 1-1.300 2M12 17.300v.200',
};
