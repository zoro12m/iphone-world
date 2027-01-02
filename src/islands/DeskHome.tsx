import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { fetchPhoto, ownAddress, prepareFree, standFree, upload, type Free } from '~/client/photos';
import { warm } from '~/client/sharp';
import { cutOf } from '~/data/cuts';
import type { Frame } from '~/lib/cutout';
import { shopDay } from '~/lib/day';
import { aboutSlide, arrange, belongs, canStand, hasItsDay, homeParts, isOwn, LINE, MOST_SLIDES, places, slideOf, stillNeeds, TITLE, WORD, type Good, type Row, type Slide } from '~/lib/home';
import { isAvailable, isGone } from '~/lib/kind';
import { money, priceLabel } from '~/lib/money';
import { small } from '~/lib/photo-size';
import { count, listed } from '~/lib/pieces';
import { spell } from '~/lib/spelling';
import { FindBox, say, useMore } from './desk-parts';
import { FrameWindow } from './DeskFrame';
import { Sharper } from './Sharper';
import { find, linkTo, nameOf, type DeskProduct, type Part } from './desk-types';
import { Ico, niceDate, Note, useSubmit } from './ui';

/** A product the way the page sees it: only pieces that can be sold count, and the photo customers see comes first. */
export type Seen = Good & Pick<DeskProduct, 'storage_options' | 'storage_prices' | 'pieces'> & { desk: DeskProduct };
export const seenBy = (products: DeskProduct[]): Seen[] => products.filter((p) => p.active).map((p) => ({ ...p, stock: count(listed(p)), images: p.photo ? [{ url: p.photo }] : [], desk: p }));

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** A list somebody works on before it is saved. When a colleague saved another one meanwhile, that one shows, unless something here was changed. */
export function useDraft<T>(saved: T) {
  const [now, setNow] = useState(saved), was = useRef(saved);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = saved;
    if (!same(before, saved)) setNow((n) => (same(n, before) ? saved : n));
  }, [JSON.stringify(saved)]);
  return { now, setNow, changed: !same(now, saved), undo: () => setNow(saved) };
}

/** The price and what there is, in the words of the site. */
const stateOf = (p: Seen) => (p.preorder ? 'Pre-order' : isAvailable(p) ? `${p.stock} in stock` : 'Sold out');
/** Why something that was chosen does not show now. */
const whyNot = (id: number, products: DeskProduct[], goods: Seen[], row?: Row): string | null => {
  const p = goods.find((x) => x.id === id);
  if (!p) return products.some((x) => x.id === id) ? 'Hidden from the shop, so it does not show' : 'Deleted, so it does not show';
  if (isGone(p)) return 'Sold, so it does not show';
  if (row === 'deals' && isAvailable(p)) return belongs.deals(p) ? null : 'It has no old price now, so it does not show';
  return !row || belongs[row](p) ? null : 'Sold out, so it does not show until it is back';
};

/** The buttons that change the place of something in its list. */
export const Moves = ({ name, i, n, onMove, onOut, children }: { name: string; i: number; n: number; onMove(to: number): void; onOut?(): void; children?: ComponentChildren }) => (
  <p class="dk-links dk-moves">
    <button class="dk-round" type="button" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => onMove(i - 1)}><Ico name="up" size={20} /></button>
    <button class="dk-round" type="button" aria-label={`Move ${name} down`} disabled={i === n - 1} onClick={() => onMove(i + 1)}><Ico name="down" size={20} /></button>
    {children}{onOut && <button class="link" type="button" aria-label={`Take out ${name}`} onClick={onOut}>Take out</button>}
  </p>
);
export const moveTo = <T,>(list: T[], from: number, to: number) => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; };

/** Stays at the bottom while something is not saved yet. */
export const Keep = ({ busy, message, onSave, onUndo, button }: { busy: boolean; message: string | null; onSave(): void; onUndo(): void; button: string }) => (
  <div class="dk-keep" data-dirty>{message && <Note>{message}</Note>}<p class="dk-links"><button class="btn lime" type="button" disabled={busy} onClick={onSave}>{busy ? 'Saving' : button}</button><button class="btn quiet" type="button" disabled={busy} onClick={onUndo}>Undo</button><span class="soft">Customers see it once you save.</span></p></div>
);

/** A window to choose one product from. */
function Choose({ title, note, goods, onPick, onClose }: { title: string; note?: string; goods: Seen[]; onPick(id: number): void; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), [text, setText] = useState('');
  useLayoutEffect(() => { box.current?.showModal(); }, []);
  const wanted = new Set(find(goods.map((p) => p.desk), text).map((p) => p.id)), { rows, more } = useMore(goods.filter((p) => wanted.has(p.id)), text);
  return (
    <dialog class="dk-move dk-choose" ref={box} onClose={onClose} aria-labelledby="dk-choose-title">
      <header><h2 id="dk-choose-title">{title}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
      <FindBox label="Find a product" placeholder="Name, short code or barcode" value={text} onValue={setText} />
      {note && <p class="soft">{note}</p>}
      {rows.length ? <ul class="dk-picks">{rows.map((p) => (
        <li key={p.id}><button type="button" onClick={() => { onPick(p.id); box.current?.close(); }}>{p.images[0] ? <img src={p.images[0].url} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}<span class="dk-title"><b>{nameOf(p.desk)}</b><small>{stateOf(p)}</small></span><strong class="num">{priceLabel(p)}</strong></button></li>
      ))}</ul> : <p class="dk-none">{text ? 'Nothing matches that.' : 'There is nothing else to choose from.'}</p>}
      {more}
    </dialog>
  );
}

/* ---------------------------------------------------------------- the large banner */
/** The photo of a slide as the page shows it: its address here, whether it stands without a wall, and how many of it. The first photo of a product comes small already. */
function pictureOf(p: Seen | undefined, s: Slide) {
  const url = s.url || p?.images[0]?.url || '', cut = url ? cutOf(url) : undefined, free = s.free || Boolean(cut);
  return { src: cut ? `/cut/${cut.file}.webp` : ownAddress(!s.url || free ? url : small(url)), free, row: free ? s.row || cut?.row || 1 : 1, cut: Boolean(cut) };
}

/** The banner, small: the same words, the same photo, in the same places. */
function Scene({ p, s }: { p?: Seen; s: Slide }) {
  const { src, free, row } = pictureOf(p, s);
  return (
    <div class="dk-scene" data-free={free || undefined}>
      <p><small>{s.word || 'New arrivals'}</small><b>{spell(s.title) || p?.name_en || 'Write a name'}</b><span>{spell(s.text) || (p && aboutSlide(p.desk))}</span>{p && <strong class="num">{priceLabel(p)}</strong>}{p && !isAvailable(p) && <span>Sold out for now</span>}</p>
      {src && <div data-row={row} aria-hidden="true">{Array.from({ length: row }, (_, k) => <img key={k} src={src} alt="" style={`--k:${row - 1 - k}`} />)}</div>}
    </div>
  );
}

export function Banner({ data, save, goods }: Part & { goods: Seen[] }) {
  const { home } = data.settings, { now, setNow, changed, undo } = useDraft(home.banner);
  const [open, setOpen] = useState<number | null>(null), [adding, setAdding] = useState(false), [sharpening, setSharpening] = useState(false);
  const { busy, message, run } = useSubmit();
  const byId = new Map(goods.map((p) => [p.id, p])), today = shopDay();
  // What the shop chose by itself can be changed right where it stands. From then on it is the choice of the owner.
  const list = now.length ? now : arrange(goods, { ...home, banner: [] }).banner.map((b) => b.slide);
  const change = (next: Slide[]) => setNow(next);
  const patch = (id: number, over: Partial<Slide>) => setNow((was) => (was.length ? was : list).map((s) => (s.id === id ? { ...s, ...over } : s)));
  /** One without a product: a picture, a name, and a button that opens the product once there is one. */
  const addOwn = () => { const id = Math.min(0, ...list.map((s) => s.id)) - 1; change([...list, slideOf(id)]); setOpen(id); };
  const keep = () => void run(async () => { await save({ type: 'home_banner', slides: now }); setOpen(null); say(now.length ? 'The banner is on the home page' : 'The shop chooses the banner again'); });
  return (
    <section><h2>New arrivals</h2><p>The large banner of the home page. It shows one after the other, in this order. Add a product, or make one of your own with any picture and words.</p>
      <p class="dk-says" data-own={now.length > 0 || undefined}><Ico name={now.length ? 'check' : 'shop'} size={20} /><span>{now.length ? 'You chose these.' : 'The shop chose these by itself: new iPhones with a photo, and first the ones you have. Change anything, and the choice is yours.'}</span>{now.length > 0 && <button class="link" type="button" onClick={() => { setOpen(null); change([]); }}>Let the shop choose</button>}</p>
      <Sharper photos={list.filter((s) => s.url)} onBusy={setSharpening} onDone={(was, url) => setNow((all) => all.map((s) => (s.url === was ? { ...s, url } : s)))} />
      <ol class="dk-slides">{list.map((s, i) => {
        const own = isOwn(s), p = byId.get(s.id), name = s.title || p?.name_en || data.products.find((x) => x.id === s.id)?.name_en || (own ? 'Your own' : 'This product'), needs = own && stillNeeds(s);
        const why = needs ? `Add a ${needs}, then it shows` : (own ? null : whyNot(s.id, data.products, goods)) ?? (p && !canStand(p, s) ? 'It has no photo yet, so it does not show' : hasItsDay(s, today) ? null : s.from > today ? `It shows from ${niceDate(s.from)}` : 'Its last day is over, so it does not show');
        return (
          <li key={s.id}>
            {(p || own) && <Scene p={p} s={s} />}
            {why && <p class="dk-why"><b>{name}</b>{why}</p>}
            <Moves name={name} i={i} n={list.length} onMove={(to) => change(moveTo(list, i, to))} onOut={() => { setOpen(null); change(list.filter((x) => x.id !== s.id)); }}>
              {(p || own) && <button class="btn small quiet" type="button" aria-expanded={open === s.id} aria-label={`${open === s.id ? 'Close' : 'Picture and words'}, ${name}`} onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'Close' : 'Picture and words'}</button>}
            </Moves>
            {(p || own) && open === s.id && <Dress p={p} s={s} goods={goods} onChange={(over) => patch(s.id, over)} />}
          </li>
        );
      })}</ol>
      {!list.length && <p class="dk-none">Nothing is in the banner, so the home page leaves it out. Add a product with a photo, or make one of your own.</p>}
      {list.length < MOST_SLIDES ? <p class="dk-links"><button class="btn" type="button" onClick={addOwn}><Ico name="plus" size={20} />Make your own</button><button class="btn quiet" type="button" onClick={() => setAdding(true)}>Add a product</button></p> : <p class="soft">The banner shows {MOST_SLIDES} at most. Take one out to add another.</p>}
      {adding && <Choose title="Add to the banner" note="Only products with a photo can stand here." goods={goods.filter((p) => canStand(p) && !list.some((s) => s.id === p.id))} onPick={(id) => change([...list, slideOf(id)])} onClose={() => setAdding(false)} />}
      {changed && <Keep busy={busy || sharpening} message={message} button="Save the banner" onSave={keep} onUndo={() => { setOpen(null); undo(); }} />}
    </section>
  );
}

/** The picture and the words of one slide. What it shows changes right above, in the banner itself. */
function Dress({ p, s, goods, onChange }: { p?: Seen; s: Slide; goods: Seen[]; onChange(over: Partial<Slide>): void }) {
  const [choosing, setChoosing] = useState(false), opens = s.to ? goods.find((x) => x.id === s.to && !isGone(x)) : undefined;
  const [doing, setDoing] = useState(''), [asked, setAsked] = useState<0 | 1 | 3 | null>(null), [note, setNote] = useState<string | null>(null);
  const { busy, message, run } = useSubmit();
  /** The photo with its wall, for each one that lost it here. */
  const walls = useRef(new Map<string, { url: string; source?: Blob }>());
  const [framing, setFraming] = useState(false);
  // Of one that was saved without its wall, nothing else is left.
  const at = pictureOf(p, s), wall = walls.current.get(s.url), before = wall?.url ?? s.url, bare = s.free && !wall;
  const own = p?.desk.images.map((i) => i.url) ?? [], choices = [...new Set([...(p ? ['', ...own.slice(1)] : []), ...(before ? [before] : [])])];
  const work = (what: string, job: () => Promise<void>) => void run(async () => { setDoing(what); setNote(null); try { await job(); } finally { setDoing(''); setAsked(null); } });
  /** A new photo loses its background like every other one of the shop. */
  const add = (file?: File) => file && work('Preparing the photo', async () => {
    const shot = await prepareFree(file, setDoing), url = await upload((shot.clear ?? shot.original)!);
    walls.current.set(url, { url, source: shot.source });
    setNote(shot.note);
    onChange({ url, free: false, row: 0 });
    // It stands in the banner like the ones the shop has, without a square around it. One tap brings the wall back.
    if (shot.free.version) await put(1, url, shot.free);
  });
  const cut = async (row: 1 | 3, from: string, frame?: Frame) => {
    const known = walls.current.get(from);
    await put(row, from, await standFree(known?.source ?? await fetchPhoto(known?.url || from || own[0]), frame, setDoing));
  };
  const put = async (row: 1 | 3, from: string, made: Free) => {
    const known = walls.current.get(from);
    setNote(made.note);
    if (!made.version) return;
    const free = await upload(made.version);
    walls.current.set(free, { url: known?.url ?? from, source: known?.source });
    onChange({ url: free, free: true, row: made.narrow ? row : 1 });
    if (row === 3 && !made.narrow) setNote('It is too wide to stand three times, so it stands on its own.');
  };
  const stand = (row: 0 | 1 | 3, frame?: Frame) => {
    if (!row) return onChange({ url: before, free: false, row: 0 });
    if (at.free && !frame) return onChange({ row });
    setAsked(row);
    work('Taking the wall away', () => cut(row, s.url, frame));
  };
  // A picture of the free library is of the same model, but not a photo of the shop, so nothing on it is changed.
  const ours = own.length > 0 || s.url !== '', now = asked ?? (at.free ? at.row : 0);
  const ways: [0 | 1 | 3, string][] = [...(at.cut || bare ? [] : [[0, 'With its wall'] as [0, string]]), [1, 'On its own'], [3, 'Three in a row']];
  const day = (key: 'from' | 'until', label: string) => <label class="field"><span>{label}</span><input type="date" value={s[key]} onInput={(e) => onChange({ [key]: (e.target as HTMLInputElement).value })} /></label>;
  const text = (key: 'word' | 'title' | 'text', label: string, most: number, usual: string) => <label class="field"><span>{label}</span><input maxLength={most} value={s[key]} placeholder={usual} onInput={(e) => onChange({ [key]: (e.target as HTMLInputElement).value })} /></label>;
  return (
    <div class="dk-dress">
      <fieldset><legend class="label">Picture</legend>
        <ul class="dk-thumbs">{choices.map((url, i) => <li key={url}><label><input class="sr" type="radio" name={`photo-${s.id}`} checked={before === url} disabled={busy} onChange={() => { setNote(null); onChange({ url, free: false, row: 0 }); }} /><img src={ownAddress(url ? small(url) : p?.images[0]?.url ?? '')} alt={url ? `Photo ${i + 1}` : 'The first photo of the product'} /></label></li>)}
          <li class="dk-add"><label onClick={warm}><input type="file" accept="image/*" disabled={busy} onChange={(e) => { const input = e.target as HTMLInputElement; add(input.files?.[0]); input.value = ''; }} /><span>{choices.length ? 'Another photo' : 'Add a photo'}</span></label></li></ul>
        {ours && <div class="choices" role="group" aria-label="How it stands">{ways.map(([row, label]) => <label class="choice" key={row}><input type="radio" name={`row-${s.id}`} checked={now === row} disabled={busy} onChange={() => stand(row)} /><span>{label}</span></label>)}</div>}
        {ours && !at.cut && !bare && <p><button class="btn small quiet" type="button" disabled={busy} onClick={() => setFraming(true)}>Frame the item</button></p>}
        {framing && <FrameWindow photo={wall?.source ?? ownAddress(before || own[0])} onFrame={(f) => stand(now === 3 ? 3 : 1, f)} onClose={() => setFraming(false)} />}
        {doing && <p class="dk-making" role="status"><b>{doing}</b></p>}
        {note && <p class="soft" role="status">{note}</p>}
        {message && <Note>{message}</Note>}
      </fieldset>
      <div class="dk-3">{text('word', 'Small words on top', WORD, 'New arrivals')}{text('title', 'Name', TITLE, p?.name_en ?? 'iPhone 18 Pro Max')}{text('text', 'Line under it', LINE, (p && aboutSlide(p.desk)) || 'Colour and size')}</div>
      <div class="dk-3">{day('from', 'First day (optional)')}{day('until', 'Last day (optional)')}</div>
      {p ? <p class="soft">What you leave empty comes from the product. <a class="link" href={linkTo('Products', '', String(p.id))}>Open the product</a> to change its price or its own photos.</p> : <div class="dk-goes">
        <p><b>{opens ? `“Buy now” opens ${nameOf(opens.desk)}` : 'The button opens no product yet'}</b><small class="soft">{opens ? 'Customers see the price there, with its colours and sizes.' : s.to ? 'The one you chose is sold or hidden. Until you choose another, customers ask you about it.' : 'Until you choose one, it says “Ask us about it” and customers write to you.'}</small></p>
        <p class="dk-links"><button class="btn small quiet" type="button" onClick={() => setChoosing(true)}>{opens ? 'Another product' : 'Choose the product'}</button>{s.to > 0 && <button class="link" type="button" onClick={() => onChange({ to: 0 })}>No product</button>}</p>
        {choosing && <Choose title="What “Buy now” opens" goods={goods.filter((x) => !isGone(x))} onPick={(id) => onChange({ to: id })} onClose={() => setChoosing(false)} />}
      </div>}
    </div>
  );
}

/* ---------------------------------------------------------------- the order of the page */
/** The first screen and the brands stay where they are. Everything below can change places or be hidden. */
export function Parts({ data, save }: Part) {
  const { now, setNow, changed, undo } = useDraft(data.settings.home.parts), { busy, message, run } = useSubmit();
  const nameOfPart = (key: string) => homeParts.find((p) => p.key === key)!.name;
  return (
    <section><h2>Order of the page</h2><p>The first screen stays at the top. Put below it what matters most to you. A part with nothing in it leaves the page by itself.</p>
      <ol class="dk-places dk-parts">{now.map((p, i) => (
        <li key={p.key} data-off={p.on ? undefined : ''}><label class="dk-check dk-title"><input type="checkbox" checked={p.on} onChange={() => setNow(now.map((x) => (x === p ? { ...x, on: !x.on } : x)))} /><b>{nameOfPart(p.key)}</b></label><Moves name={nameOfPart(p.key)} i={i} n={now.length} onMove={(to) => setNow(moveTo(now, i, to))} /></li>
      ))}</ol>
      {changed && <Keep busy={busy} message={message} button="Save the order" onSave={() => void run(async () => { await save({ type: 'home_parts', parts: now }); say('The home page is saved'); })} onUndo={undo} />}
    </section>
  );
}

/* ---------------------------------------------------------------- the rows of cards */
const about: Record<Row, { name: string; text: string; why: string }> = {
  deals: { name: 'Pay less today', text: 'Products with an old price. Without any, this part leaves the page.', why: 'Only what has an old price and is in stock.' },
  today: { name: 'In the shop today', text: 'What you have next to the iPhones. Somebody who said which iPhone they have sees what fits that one instead.', why: 'Only what is in stock, and no iPhones: they have a row of their own.' },
  phones: { name: 'Choose your next iPhone', text: 'The iPhones above the repairs. One that is sold out may stand here: customers leave their number for it.', why: 'Only iPhones.' },
};
export const nameOfRow = (row: Row) => about[row].name;

export function RowOf({ row, data, save, goods }: Part & { row: Row; goods: Seen[] }) {
  const { home } = data.settings, { now, setNow, changed, undo } = useDraft(home[row]), most = places[row];
  const [adding, setAdding] = useState(false);
  const { busy, message, run } = useSubmit();
  const shown = useMemo(() => arrange(goods, { ...home, [row]: now })[row], [goods, home, row, now]);
  // First what was chosen, also when it does not show just now, and then what the shop put in the places that are left.
  const list = [...now, ...shown.map((p) => p.id).filter((id) => !now.includes(id))];
  const change = (next: number[]) => setNow(next.slice(0, most));
  const keep = () => void run(async () => { await save({ type: 'home_row', row, ids: now }); say(now.length ? 'The home page is saved' : 'The shop chooses this row again'); });
  const { name, text, why } = about[row];
  return (
    <section><h2>{name}</h2><p>{text}</p>
      <p class="dk-says" data-own={now.length > 0 || undefined}><Ico name={now.length ? 'check' : 'shop'} size={20} /><span>{now.length ? 'You chose these. When one of them cannot show, the shop fills its place.' : 'The shop chose these by itself. Change anything, and the choice is yours.'}</span>{now.length > 0 && <button class="link" type="button" onClick={() => change([])}>Let the shop choose</button>}</p>
      {list.length ? <ol class="dk-places">{list.map((id, i) => {
        const p = goods.find((x) => x.id === id), title = data.products.find((x) => x.id === id)?.name_en ?? 'This product', no = whyNot(id, data.products, goods, row);
        return (
          <li key={id} data-off={no ? '' : undefined}>
            {p?.images[0] ? <img src={p.images[0].url} alt="" /> : <span class="dk-nopic">No photo</span>}
            <span class="dk-title"><b>{p ? nameOf(p.desk) : title}</b><small>{no ?? (now.length > 0 && !now.includes(id) ? `Put here by the shop, ${stateOf(p!).toLowerCase()}` : stateOf(p!))}</small></span>
            {p && <strong class="num">{priceLabel(p)}{p.compare_at_price != null && row === 'deals' && <s>{money(Number(p.compare_at_price))}</s>}</strong>}
            <Moves name={title} i={i} n={list.length} onMove={(to) => change(moveTo(list, i, to))} onOut={() => change(list.filter((x) => x !== id))} />
          </li>
        );
      })}</ol> : <p class="dk-none">{row === 'deals' ? 'Nothing has an old price now, so customers do not see this part.' : 'There is nothing to show here yet, so customers do not see this part.'}</p>}
      <p class="dk-links"><button class="btn" type="button" onClick={() => setAdding(true)}><Ico name="plus" size={20} />{list.length < most ? 'Add a product' : 'Put another one first'}</button></p>
      {adding && <Choose title={name} note={why} goods={goods.filter((p) => belongs[row](p) && !isGone(p) && !list.includes(p.id))} onPick={(id) => change(list.length < most ? [...list, id] : [id, ...list])} onClose={() => setAdding(false)} />}
      {changed && <Keep busy={busy} message={message} button="Save this row" onSave={keep} onUndo={undo} />}
    </section>
  );
}
