import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CameraError, readPhoto, watch, type Eye, type Wanted } from '~/client/scan';
import { cleanCode, isImei, productWith } from '~/lib/codes';
import { money } from '~/lib/money';
import { listed, pieceName, same } from '~/lib/pieces';
import type { Piece } from '~/lib/types';
import { phoneLink } from './DeskLedger';
import { say } from './desk-parts';
import { canOpen, find, nameOf, pickOf, type DeskProduct, type Go, type Part } from './desk-types';
import { Field, Ico, Note, useSubmit } from './ui';

/** What the window says about the last code. */
export interface Heard { text: string; bad?: boolean }

/**
 * The camera, and two ways out where it cannot be used: a photo, or typing. A hand scanner types too, and ends with Enter.
 * Each code goes to `onCode` once, and again when it was out of sight for a moment.
 */
export function Camera({ wanted, heard, onCode }: { wanted: Wanted; heard?: Heard | null; onCode(code: string): void }) {
  const video = useRef<HTMLVideoElement>(null);
  const tell = useRef(onCode);
  tell.current = onCode;
  const [state, setState] = useState<'opening' | 'on' | string>('opening');
  const [beside, setBeside] = useState(false);
  const [eye, setEye] = useState<Eye | null>(null);
  const [light, setLight] = useState(false);
  const [again, setAgain] = useState(0);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<'' | 'looking' | 'nothing'>('');
  const on = state === 'on', words = state !== 'on' && state !== 'opening' ? state : null;
  // With the window, not a moment after it: the camera goes off before anything else shows.
  useLayoutEffect(() => {
    const off = new AbortController();
    setState('opening');
    setLight(false);
    const got = (code: string) => { setBeside(false); navigator.vibrate?.(50); tell.current(code); };
    watch(video.current!, off.signal, wanted, got, () => setBeside(true)).then((e) => { if (!off.signal.aborted) { setEye(e); setState('on'); } }, (e: Error) => { if (!off.signal.aborted) setState(e instanceof CameraError ? e.message : 'The camera did not start.'); });
    return () => off.abort();
  }, [again]);
  const typed = () => { const code = cleanCode(text); if (code.length > 1) { tell.current(code); setText(''); } };
  const look = async (file?: File) => {
    if (!file) return;
    setPhoto('looking');
    const code = await readPhoto(file, wanted).catch(() => null);
    setPhoto(code ? '' : 'nothing');
    if (code) tell.current(code);
  };
  const status = photo === 'looking' ? 'Looking at the photo' : photo === 'nothing' ? 'There is no code we can read in that photo. Take it closer, straight and with more light.' : heard?.text ?? (beside ? 'That is the IMEI. Hold the frame over the other barcode.' : on ? 'Hold the barcode or QR code in the frame.' : words ?? 'Opening the camera');
  return (
    <div class="dk-camera">
      <div class="dk-eye" data-on={on || undefined} data-got={heard && !heard.bad ? heard.text : undefined}>
        <video ref={video} muted playsInline aria-label="What the camera sees" />
        {on && <i aria-hidden="true" key={heard?.text} data-hit={(heard && !heard.bad) || undefined} />}
        {!on && <Ico name="camera" size={34} />}
        {on && eye?.light && <button class="btn small" type="button" aria-pressed={light} onClick={() => { eye.light!(!light); setLight(!light); }}>{light ? 'Light off' : 'Light on'}</button>}
      </div>
      <p class="dk-heard" role="status" data-bad={heard?.bad || photo === 'nothing' || undefined} data-good={(heard && !heard.bad && !photo) || undefined}>{status}</p>
      <div class="dk-ways">
        <label class="field"><span class="sr">Or type the code</span><input type="text" autocomplete="off" autocapitalize="characters" spellcheck={false} enterkeyhint="go" placeholder="Or type the code" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); typed(); } }} /></label>
        {text.trim() ? <button class="btn small" type="button" onClick={typed}>Use it</button> : <label class="btn small quiet"><input class="sr" type="file" accept="image/*" onChange={(e) => { const input = e.target as HTMLInputElement; void look(input.files?.[0]); input.value = ''; }} />Use a photo</label>}
        {words && <button class="btn small quiet" type="button" onClick={() => setAgain(again + 1)}>Try the camera again</button>}
      </div>
    </div>
  );
}

/** A window around the camera, and around what is asked about a code. */
export function ScanWindow({ title, close = 'Close', children, onClose }: { title: string; close?: string; children: ComponentChildren; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    box.current?.showModal();
    // A hand scanner types right away. On a phone the keyboard would cover the camera.
    if (box.current?.querySelector('[autofocus]')) return;
    if (matchMedia('(pointer: fine)').matches) box.current?.querySelector<HTMLInputElement>('.dk-ways input')?.focus(); else box.current?.focus();
  }, []);
  return (
    <dialog class="dk-move dk-scan" ref={box} tabIndex={-1} onClose={onClose} aria-labelledby="dk-scan-title">
      <div><header><h2 id="dk-scan-title">{title}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>{close}</button></header>{children}</div>
    </dialog>
  );
}

/** Finds a product by its name, short code or barcode. Enter takes the first one, so a hand scanner works here too. */
export function Picker({ products, label, name, error, placeholder = 'Name, short code or barcode', autofocus, side, off, none, onNone, onPick }: {
  products: DeskProduct[]; label: string; name?: string; error?: string; placeholder?: string; autofocus?: boolean; side(p: DeskProduct): string;
  /** Those that cannot be chosen now. */
  off?(p: DeskProduct): boolean; none?(text: string): ComponentChildren;
  /** Enter, and nothing matches. */
  onNone?(text: string): void; /** `scanned` when it was the whole barcode of a piece. */ onPick(p: DeskProduct, piece?: Pick<Piece, 'storage' | 'color'>, scanned?: boolean): void;
}) {
  const [text, setText] = useState('');
  const words = text.trim(), found = words ? find(products.filter((p) => !p.archived_at), words).slice(0, 6) : [];
  const pick = (p: DeskProduct) => {
    const whole = productWith([p], words);
    onPick(p, whole?.piece, Boolean(whole?.piece));
    setText('');
  };
  const enter = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !words) return;
    e.preventDefault();
    const first = found.find((p) => !off?.(p));
    if (first) pick(first);
    else if (!found.length && onNone) { onNone(words); setText(''); }
  };
  return (
    <div class="dk-search"><Field label={label} name={name} type="search" autocomplete="off" autofocus={autofocus} placeholder={placeholder} value={text} error={error} onInput={(e) => setText((e.target as HTMLInputElement).value)} onKeyDown={enter} />
      {words && (found.length ? <ul>{found.map((p) => <li key={p.id}><button type="button" disabled={off?.(p)} onClick={() => pick(p)}><span>{nameOf(p)}{p.code && <small>{p.code}</small>}</span><small class="num">{side(p)}</small></button></li>)}</ul> : none?.(words) ?? <p class="soft">Nothing matches that.</p>)}
    </div>
  );
}

/** A barcode nobody knows yet: which product it is on. The desk remembers it from then on. */
export function NewCode({ code, data, save, onDone, onNew, onBack }: Part & { code: string; onDone(p: DeskProduct, piece: Pick<Piece, 'storage' | 'color'>): void; onNew(): void; onBack(): void }) {
  const [p, setP] = useState<DeskProduct | null>(null);
  const [which, setWhich] = useState('');
  const { busy, message, run } = useSubmit();
  const all = p ? listed(p) : [], piece = all.length === 1 ? all[0] : all.find((x) => pieceName(x) === which);
  const keep = () => void run(async () => {
    await save({ type: 'barcode', product_id: p!.id, code, storage: piece?.storage ?? '', color: piece?.color ?? '' });
    say(`The desk knows this barcode now: ${nameOf(p!)}`);
    onDone(p!, piece ?? { storage: '', color: '' });
  });
  return (
    <div class="dk-newcode">
      <p>No product has this code yet: <b class="dk-digits">{code}</b></p>
      {p ? <>
        <p class="dk-chosen"><b>{nameOf(p)}</b><button class="link" type="button" onClick={() => { setP(null); setWhich(''); }}>Another one</button></p>
        {all.length > 1 && <fieldset><legend class="label">Which one is it on?</legend><div class="choices">{all.map((x) => <label class="choice" key={pieceName(x)}><input type="radio" name="code-piece" checked={which === pieceName(x)} onChange={() => setWhich(pieceName(x))} /><span>{pieceName(x)}</span></label>)}</div></fieldset>}
        {message && <Note>{message}</Note>}
        <p class="dk-links"><button class="btn lime" type="button" disabled={busy || !piece} onClick={keep}>{busy ? 'Saving' : 'Remember it'}</button></p>
      </> : <>
        <Picker products={data.products} label="Which product is it?" autofocus side={(x) => `${x.stock} in stock`} onPick={setP} />
        <p class="dk-links"><button class="btn quiet" type="button" onClick={onNew}>It is a new product</button><button class="link" type="button" onClick={onBack}>Scan again</button></p>
      </>}
    </div>
  );
}

/** The scanner in the bar at the top: shows what something is, and what can be done with it. */
export default function Scan({ data, save, go, onClose }: Part & { go: Go; onClose(): void }) {
  const [code, setCode] = useState('');
  const leave = (area: Parameters<Go>[0], show = '', pick = '') => () => { onClose(); go(area, show, pick); };
  const owner = canOpen('Buying', data);
  const hit = code ? productWith(data.products, code) : null;
  const phone = !hit && isImei(code) ? data.ledger?.phones.find((f) => f.imei.replace(/\D/g, '') === code) : undefined;
  const p = hit?.product ?? data.products.find((x) => x.id === phone?.product_id);
  const piece = hit?.piece ?? (phone ? { storage: phone.piece_storage, color: phone.piece_color } : undefined);
  const known = p && piece && listed(p).find((x) => same(x, piece));
  const there = p ? known?.stock ?? p.stock : 0;
  const again = <button class="link" type="button" onClick={() => setCode('')}>Scan again</button>;
  return (
    <ScanWindow title={p ? 'This is' : phone ? 'In your ledger' : code ? 'A new code' : 'Scan'} onClose={onClose}>
      {!code ? <Camera wanted="any" onCode={setCode} />
      : p ? <div class="dk-found">
          <div class="dk-this">{p.photo ? <img src={p.photo} alt="" /> : <span class="dk-nopic">No photo</span>}
            <p><b>{nameOf(p)}</b>{known && pieceName(known) && <span>{pieceName(known)}</span>}<span class="num"><span data-low={there === 0 || undefined}>{there === 0 ? 'Sold out' : `${there} in stock`}</span>, {p.price_on_request ? 'price on request' : money(Number(p.storage_prices[known?.storage ?? ''] ?? p.price))}</span>{p.place && <small>Lies in: {p.place}</small>}{phone && <small>IMEI {phone.imei}</small>}</p></div>
          {phone ? <p class="soft">{phone.gone_at ? `This phone left your ledger${phone.order ? `, with order ${phone.order.number}` : ''}.` : 'This phone is in your ledger. Sell it there, and it leaves the shop by itself.'}</p>
          : <p class="dk-links"><button class="btn lime" type="button" disabled={there === 0} onClick={leave('Products', '', pickOf('sell', p, known))}>Sell</button><button class="btn" type="button" onClick={leave(owner ? 'Buying' : 'Products', '', pickOf(owner ? 'add' : 'in', p, known))}>Receive</button></p>}
          <p class="dk-links"><button class="btn small quiet" type="button" onClick={leave('Products', '', String(p.id))}>Open the product</button>{again}</p>
        </div>
      : phone ? <div class="dk-found"><p><b>{phone.name}</b></p><p class="soft">{[phone.storage, phone.color, `IMEI ${phone.imei}`].filter(Boolean).join(', ')}. It is not in the shop yet.</p><p class="dk-links"><button class="btn lime" type="button" onClick={leave(...phoneLink(phone))}>Give it a price</button>{again}</p></div>
      : isImei(code) ? <div class="dk-found"><p>No phone here has the IMEI <b class="dk-digits">{code}</b>.</p><p class="soft">The stock book remembers the IMEI of phones that were bought or sold, when somebody wrote it down.</p><p class="dk-links"><button class="btn" type="button" onClick={leave('Products', 'book', code)}>Look in the stock book</button>{again}</p></div>
      : <NewCode code={code} data={data} save={save} onDone={() => setCode(code)} onNew={leave('Products', '', `code-${code}`)} onBack={() => setCode('')} />}
    </ScanWindow>
  );
}
