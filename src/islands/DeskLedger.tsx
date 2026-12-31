import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import type { Trouble } from '~/lib/ledger';
import { nameLedgerPhone } from '~/lib/ledger-names';
import { listed, pieceName } from '~/lib/pieces';
import { plain, readyIphones } from '~/lib/ready';
import { ask, attempt, Empty, say, sure } from './desk-parts';
import { linkTo, nameOf, type DeskData, type DeskProduct, type LedgerPhone, type Part } from './desk-types';
import { Field, niceTime, Note, useSubmit, values } from './ui';

/** Several new phones that are all the same make one line. A pre-owned phone is always one of its own. */
export type Alike = [LedgerPhone, ...LedgerPhone[]];
const alike = (phones: LedgerPhone[]): Alike[] => {
  const groups = new Map<string, Alike>();
  for (const f of phones) {
    const { name, storage, color } = nameLedgerPhone(f);
    const key = f.is_new ? `${plain(name)}|${storage}|${plain(color?.name ?? '')}|${f.no_customs}` : f.id;
    const group = groups.get(key);
    if (group) group.push(f); else groups.set(key, [f]);
  }
  return [...groups.values()];
};
/** What there is to do with the phones of the ledger. */
export function ledgerWork({ ledger }: DeskData) {
  const phones = ledger?.link?.lookedAt ? ledger.phones : [];
  const free = phones.filter((f) => !f.gone_at && !f.product_id && !f.order);
  return {
    waiting: free.filter((f) => !f.skipped), skipped: free.filter((f) => f.skipped),
    here: phones.filter((f) => !f.gone_at && f.product_id && f.order?.status !== 'delivered'),
  };
}

const ids = (group: LedgerPhone[]) => group.map((f) => f.id);
const some = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;
const imeis = (group: LedgerPhone[]) => { const known = group.map((f) => f.imei).filter(Boolean); return known.length ? `IMEI ${known.slice(0, 3).join(', ')}${known.length > 3 ? ` and ${known.length - 3} more` : ''}` : 'No IMEI in your ledger'; };
/** What the ledger calls a phone nobody paid customs for. Its owner uses this word, and a phone without it is mjamrak. */
export const NO_CUSTOMS = 'Not mjamrak';
export const aboutPhone = (f: LedgerPhone) => {
  const { storage, color, battery } = nameLedgerPhone(f);
  return [f.no_customs && NO_CUSTOMS, storage, color?.name, battery && `battery ${battery}`].filter(Boolean).join(', ');
};
const titleOf = (group: Alike) => <div class="dk-title"><b>{group.length > 1 && `${group.length} × `}{nameLedgerPhone(group[0]).name}</b><small>{[group[0].is_new ? 'New' : 'Pre-owned', aboutPhone(group[0])].filter(Boolean).join(', ')}</small><small>{imeis(group)}</small></div>;
/** The colour of a phone, where a product has its photo. */
export const Tone = ({ hex }: { hex?: string }) => <span class="dk-swatch" aria-hidden="true"><i style={hex && `background:${hex}`} /></span>;
/** What a price does. */
export const needPrice = 'Type a price, and customers see the phone. Until then it stays hidden.';
export const ago = (iso: string) => { const minutes = Math.floor((Date.now() - Date.parse(iso)) / 60_000); return minutes < 1 ? 'a moment ago' : minutes < 60 ? `${some(minutes, 'minute')} ago` : `on ${niceTime(iso)}`; };

/** What is wrong, and what to do about it. */
export const troubles: Record<Trouble, string> = {
  no_answer: 'Your ledger did not answer. The site keeps trying by itself.',
  signed_out: 'The login of the website does not work any more. Stop the link, then connect again.',
  not_verified: 'The email of the website is not confirmed yet. Open the mail your ledger sent there and tap the link in it. If it is not in the inbox, look in Spam.',
  not_added: 'The website is not under Employee management in your ledger yet, or with another email.',
  not_allowed: 'The website is under Employee management, but it cannot see your phones. Turn on Active for it, and tick Sell phone.',
  no_list: 'Your ledger has not made its list of phones yet. Open the website under Employee management and save it once more.',
};
const look = (save: Part['save']) => save({ path: 'ledger', type: 'look' });

/** On the dashboard, once the site has not seen the ledger for a while. Orders of its phones wait until it does. */
export function LedgerTrouble({ data }: { data: DeskData }) {
  const link = data.ledger?.link;
  if (!link?.lookedAt || !link.problem || Date.now() - Date.parse(link.lookedAt) < 30 * 60_000) return null;
  const owner = data.staff.role === 'owner';
  return (
    <section class="dk-failed"><h2>The site cannot see your ledger</h2>
      <p>{troubles[link.problem]} It last saw it {ago(link.lookedAt)}. Until it does again, customers cannot order the phones that come from it.</p>
      <p class="dk-links">{owner ? <a class="btn small" href={linkTo('Settings', 'ledger')}>Open the link with your ledger</a> : <span>Tell the owner.</span>}</p>
    </section>
  );
}

/** The words somebody can find a phone of the ledger with: the name in the shop, how it was typed there, and its IMEI. */
export const hasWords = (f: LedgerPhone, text: string) => { const all = `${nameLedgerPhone(f).name} ${f.name} ${aboutPhone(f)} ${f.is_new ? 'new' : 'pre-owned'} ${f.imei}`.toLowerCase(); return text.toLowerCase().trim().split(/\s+/).every((w) => all.includes(w)); };
/** Opens this phone in the desk: its form, where the price and the photos go. */
export const phoneLink = (f: LedgerPhone) => ['Products', 'ledger', `phone-${f.id}`] as const;
/** The phones that wait, one line for those that are the same. One more of a new model has a product to go to. What came in last is first, and then the newest iPhone. */
export function waitingGroups(data: DeskData) {
  const place = ([f]: Alike) => { const { model } = nameLedgerPhone(f); return model ? readyIphones.indexOf(model) : readyIphones.length; };
  return alike(ledgerWork(data).waiting).map((group) => ({ group, at: place(group), to: group[0].is_new ? sameProduct(data, group[0]) : undefined }))
    .sort((a, b) => b.group[0].first_seen.localeCompare(a.group[0].first_seen) || a.at - b.at || a.group[0].id.localeCompare(b.group[0].id));
}

/** What a list of phones needs from the page around it. */
interface Doors {
  /** The product a phone becomes with this price, the way the form would save it. */
  make(group: Alike, price: string): { name_en: string };
  /** Opens the form for a phone, with the price that was typed so far. */
  onPut(group: Alike, price?: string): void;
  onEdit(p: DeskProduct): void;
}
/** So many show between the products before somebody asks for all of them. */
const FEW = 8;

/**
 * The phones of the ledger that customers do not see yet. They come by themselves, with everything the ledger knows, and only the price is missing.
 * `short` is the list between the products: `text` is what somebody looks for there. The other one also says what else can be done with a phone.
 */
export function Waiting({ data, save, make, onPut, onEdit, onTyped, short, text = '' }: Part & Doors & { short?: boolean; text?: string; onTyped?(typed: boolean): void }) {
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [all, setAll] = useState(!short);
  const [joining, setJoining] = useState<{ group: Alike; to?: DeskProduct } | null>(null);
  const { busy, message, form, run } = useSubmit();
  const rows = waitingGroups(data);
  const typed = (group: Alike) => group.map((f) => prices[f.id]).find((v) => v !== undefined);
  const priceOf = (group: Alike) => typed(group) ?? (group[0].asking ? String(Number(group[0].asking)) : '');
  const found = text.trim() ? rows.filter((r) => r.group.some((f) => hasWords(f, text))) : rows, shown = all || text.trim() || found.length <= FEW + 2 ? found : found.slice(0, FEW);
  // Nothing goes in the shop that nobody saw: a price of the ledger counts while it is on the screen, and one that somebody typed always does.
  const priced = rows.filter((r) => !r.to && priceOf(r.group).trim() !== '' && (typed(r.group) !== undefined || shown.includes(r))), n = priced.reduce((sum, r) => sum + r.group.length, 0);
  const add = (group: Alike, to: DeskProduct, piece: { storage: string; color: string }) =>
    attempt(() => save({ path: 'ledger', type: 'add', phones: ids(group), product_id: to.id, ...piece, counted: false }), `${nameOf(to)}: ${some(group.length, 'phone')} added`);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      const wrong = priced.find((r) => !(Number(priceOf(r.group)) > 0));
      if (wrong) throw new SendError(`Type a price above 0 for ${nameLedgerPhone(wrong.group[0]).name}, or leave it empty.`, 'form');
      const items = priced.map(({ group }) => ({ phones: ids(group), product: make(group, priceOf(group)) }));
      // The Worker takes some at a time. What is in the shop already leaves the list, so trying again sends only the rest.
      let put = 0;
      const missed: string[] = [];
      while (items.length) {
        const part = items.splice(0, 8);
        const done = await save<{ put: string[] }>({ path: 'ledger', type: 'many', items: part });
        for (const it of part) if (it.phones.every((id) => done.put.includes(id))) put += it.phones.length; else missed.push(it.product.name_en);
      }
      say(missed.length ? `Not in the shop yet: ${missed.join(', ')}. Your ledger changed in the meantime, so look at the list again.` : `${put} ${put === 1 ? 'phone is' : 'phones are'} in the shop`, missed.length > 0);
      setPrices({});
    });
  };
  const begun = rows.some((r) => typed(r.group)?.trim());
  // Whoever shows this list only while somebody searches has to keep it as long as a price in it is not saved.
  useLayoutEffect(() => { onTyped?.(begun); return () => onTyped?.(false); }, [begun]);
  /** Return goes to the next phone without a price, so several are quick to type. Only the button puts them in the shop. */
  const next = (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const fields = [...form.current!.querySelectorAll<HTMLInputElement>('input[type=number]')], after = fields.slice(fields.indexOf(e.target as HTMLInputElement) + 1);
    (after.find((x) => !x.value) ?? form.current!.querySelector<HTMLElement>('.dk-savebar button'))?.focus();
  };
  return (
    <>
      <form method="post" class="dk-waiting-phones" ref={form} noValidate onSubmit={submit} data-dirty={begun || undefined}>
        <ul class="dk-phones" data-short={short || undefined}>{shown.map(({ group, to }) => {
          const [f] = group, { name, color } = nameLedgerPhone(f), about = [f.is_new ? 'New' : 'Pre-owned', aboutPhone(f)].filter(Boolean).join(', '), piece = to && pieceOf(to, f);
          return (
            <li key={f.id}>
              <button class="dk-one" type="button" onClick={() => onPut(group, typed(group))}><Tone hex={color?.hex} /><span class="dk-title"><b>{group.length > 1 && `${group.length} × `}{name}</b><small>{about}</small><small>{imeis(group)}</small></span></button>
              {/* One tap is enough when nobody can have counted these before. */}
              {to ? <button class="btn small" type="button" onClick={() => (piece && !uncounted(data, to, piece) ? add(group, to, piece) : setJoining({ group, to }))}>Add to {to.name_en}</button>
                : <label class="field"><span class="sr">Price of {[name, aboutPhone(f)].filter(Boolean).join(', ')} in $</span><input type="number" min="0" step="any" inputMode="decimal" enterkeyhint="next" placeholder="Price in $" value={priceOf(group)} onKeyDown={next}
                  onInput={(e) => { const v = (e.target as HTMLInputElement).value; setPrices((now) => ({ ...now, ...Object.fromEntries(group.map((x) => [x.id, v])) })); }} /></label>}
              {!short && <p class="dk-links">
                {to ? <button class="link" type="button" onClick={() => onPut(group)}>New product</button> : data.products.length > 0 && <button class="link" type="button" onClick={() => setJoining({ group })}>It is there already</button>}
                <button class="link" type="button" aria-label={`${name} is not for the shop`} onClick={() => attempt(() => save({ path: 'ledger', type: 'skip', phones: ids(group), skipped: true }), 'Left out of the shop')}>Not for the shop</button>
              </p>}
            </li>
          );
        })}</ul>
        {shown.length < found.length && <p><button class="btn small quiet" type="button" onClick={() => setAll(true)}>Show all {found.length}</button></p>}
        {message && <Note>{message}</Note>}
        {n > 0 && <p class="dk-links dk-savebar"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Put in the shop'}</button><span class="num" aria-live="polite">{n === 1 ? '1 phone has a price' : `${n} phones have a price`}</span></p>}
      </form>
      {joining && <Join key={joining.group[0].id} {...joining} data={data} save={save} onClose={() => setJoining(null)} onEdit={onEdit} />}
    </>
  );
}

/** Everything of the ledger under Products: the phones that wait, those in the shop, and those that are not for it. */
export function FromLedger({ data, save, onEdit, ...doors }: Part & Doors) {
  const { busy, message, run } = useSubmit();
  const link = data.ledger?.link, { waiting, skipped, here } = ledgerWork(data);
  // Somebody who began to link the two and comes here to see the phones has to read what is still missing.
  if (!link?.lookedAt) return <Empty title={link ? 'Your ledger is not connected yet' : 'Your ledger is not connected'} action={data.staff.role === 'owner' && <a class="btn lime" href={linkTo('Settings', 'ledger')}>{link ? 'Finish the link' : 'Connect your ledger'}</a>}>{link?.problem ? troubles[link.problem] : 'Once it is, the phones you add there show up here by themselves.'}</Empty>;
  const product = (f: LedgerPhone) => data.products.find((p) => p.id === f.product_id);
  return (
    <>
      <div class="dk-find dk-looked"><p class="soft">{link.problem ? troubles[link.problem] : `The site looked at your ledger ${ago(link.lookedAt)}.`}</p><button class="btn quiet" type="button" disabled={busy} onClick={() => void run(() => look(save))}>{busy ? 'Looking' : 'Look now'}</button></div>
      {message && <Note>{message}</Note>}
      {waiting.length ? <><p>{needPrice}</p><Waiting data={data} save={save} onEdit={onEdit} {...doors} /></> : <p class="dk-none">Every phone of your ledger is taken care of. New ones show up here by themselves.</p>}
      {here.length > 0 && <details class="dk-fold"><summary>In the shop<span class="num">{here.length}</span></summary>
        <ul class="dk-ledger">{here.map((f) => { const p = product(f); return (
          <li key={f.id}><div class="dk-title"><b>{p ? nameOf(p) : f.name}</b><small>{[f.no_customs && NO_CUSTOMS, pieceName({ storage: f.piece_storage, color: f.piece_color }), p && !p.active && 'hidden from the shop'].filter(Boolean).join(', ')}</small><small>{imeis([f])}</small></div>
            <span>{f.order && <a class="link num" href={linkTo('Orders', '', f.order.number)}>Ordered, {f.order.number}</a>}</span>
            <p class="dk-links">{p && <button class="btn small quiet" type="button" onClick={() => onEdit(p)}>Open</button>}{!f.order && <button class="link" type="button" aria-label={`Take it out of the shop: ${p ? nameOf(p) : f.name}`} onClick={() => sure({ title: `Take ${p ? nameOf(p) : f.name} out of the shop?`, text: 'It stays in your ledger, and waits in this list again.', yes: 'Take it out' }, () => save({ path: 'ledger', type: 'take_out', phone: f.id }), 'It is out of the shop')}>Take it out</button>}</p></li>
        ); })}</ul></details>}
      {skipped.length > 0 && <details class="dk-fold"><summary>Not for the shop<span class="num">{skipped.length}</span></summary>
        <ul class="dk-ledger">{alike(skipped).map((group) => <li key={group[0].id}>{titleOf(group)}<span /><p class="dk-links"><button class="btn small quiet" type="button" onClick={() => attempt(() => save({ path: 'ledger', type: 'skip', phones: ids(group), skipped: false }), 'Back on the list')}>Back on the list</button></p></li>)}</ul></details>}
    </>
  );
}

const pieceKey = (x: { storage: string; color: string }) => `${x.storage}|${x.color}`;
/** Whether the phones of a product are not mjamrak: those that are there, or the last ones when all are gone. */
const greyProduct = (data: DeskData, p: DeskProduct) => {
  const all = (data.ledger?.phones ?? []).filter((f) => f.product_id === p.id), here = all.filter((f) => !f.gone_at);
  return (here.length ? here : all).some((f) => f.no_customs);
};
/** The product of the shop this new phone is one more of. One that is not mjamrak is never one more of those that are. */
const sameProduct = (data: DeskData, f: LedgerPhone) => { const name = plain(nameLedgerPhone(f).name); return data.products.find((p) => p.condition === 'new' && plain(p.name_en) === name && greyProduct(data, p) === f.no_customs); };
/** Its size and colour there, when the product has them. */
function pieceOf(p: DeskProduct, f: LedgerPhone) {
  const { storage, color } = nameLedgerPhone(f), all = listed(p);
  return all.find((x) => (!x.storage || plain(x.storage) === plain(storage)) && (!x.color || plain(x.color) === plain(color?.name ?? ''))) ?? (all.length === 1 && !storage && !color ? all[0] : undefined);
}
/** Pieces of that kind that are in stock and belong to no phone of the ledger yet. */
const uncounted = (data: DeskData, p: DeskProduct, piece: { storage: string; color: string }) => Math.max(0, (listed(p).find((x) => pieceKey(x) === pieceKey(piece))?.stock ?? 0)
  - (data.ledger?.phones ?? []).filter((f) => f.product_id === p.id && f.piece_storage === piece.storage && f.piece_color === piece.color && !f.gone_at && !f.order).length);

/** Says which product of the shop a phone is, and whether it was counted there already. */
function Join({ group, to, data, save, onClose, onEdit }: Part & { group: Alike; to?: DeskProduct; onClose(): void; onEdit(p: DeskProduct): void }) {
  const box = useRef<HTMLDialogElement>(null);
  // What still has to be sent. When only half of it goes through, trying again sends the other half.
  const [left, setLeft] = useState<LedgerPhone[]>(group);
  const [f] = group, n = left.length, named = nameLedgerPhone(f);
  const fits = (p: DeskProduct) => Number((p.condition === 'new') === f.is_new) * 2 + Number(plain(p.name_en).startsWith(plain(named.name))) * 3;
  const products = [...data.products].sort((a, b) => fits(b) - fits(a) || a.name_en.localeCompare(b.name_en, 'en', { numeric: true }));
  const [id, setId] = useState(to?.id ?? (fits(products[0]) === 5 ? products[0].id : 0));
  const p = data.products.find((x) => x.id === id), all = p ? listed(p) : [];
  const [which, setWhich] = useState('');
  const right = p && pieceOf(p, f), piece = all.length === 1 ? all[0] : all.find((x) => pieceKey(x) === which) ?? right;
  const mixed = p && f.is_new && greyProduct(data, p) !== f.no_customs;
  const there = p && piece ? uncounted(data, p, piece) : 0, known = Math.min(there, n);
  const [counted, setCounted] = useState(true);
  const more = counted ? n - known : n;
  const { busy, message, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      if (!p || !piece) return;
      const send = (phones: LedgerPhone[], was: boolean) => (phones.length ? save({ path: 'ledger', type: 'add', phones: ids(phones), product_id: p.id, storage: piece.storage, color: piece.color, counted: was }) : null);
      const before = left.slice(0, n - more), onTop = left.slice(n - more);
      await send(before, true);
      setLeft(onTop);
      await send(onTop, false);
      say(`${nameOf(p)}: ${some(group.length, 'phone')} added`);
      onClose();
    });
  };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} aria-labelledby="dk-join-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-join-title">{n > 1 && `${n} × `}{named.name}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">{[aboutPhone(f), imeis(group)].filter(Boolean).join(', ')}</p>
        <label class="field"><span>Which product is it in the shop?</span><select value={id || ''} onChange={(e) => { setId(Number((e.target as HTMLSelectElement).value)); setWhich(''); }}><option value="" disabled>Choose a product</option>{products.map((x) => <option value={x.id} key={x.id}>{nameOf(x)}{!x.active && ', hidden'}</option>)}</select></label>
        {p && all.length === 1 && !right && (named.storage || named.color) && <p class="notice">In the shop it is {pieceName(all[0]) || 'without a size and colour'}, and your ledger says {[named.storage, named.color?.name].filter(Boolean).join(', ')}. Save only if it is really this one.</p>}
        {p && all.length > 1 && (
          <fieldset><legend class="label">Which one?</legend>
            {!right && !which && (named.storage || named.color) && <p class="notice">{p.name_en} has no {[named.storage, named.color?.name].filter(Boolean).join(' in ')} yet. <button class="link" type="button" onClick={() => { box.current?.close(); onEdit(p); }}>Add it to the product first</button></p>}
            <div class="choices">{all.map((x) => <label class="choice" key={pieceKey(x)}><input type="radio" name="piece" checked={piece !== undefined && pieceKey(piece) === pieceKey(x)} onChange={() => setWhich(pieceKey(x))} /><span>{pieceName(x)}<small class="num">{x.stock} in stock</small></span></label>)}</div>
          </fieldset>
        )}
        {p && piece && known > 0 && (
          <fieldset><legend class="label">You have {there} of {there === 1 ? 'it' : 'them'} in stock. {n === 1 ? 'Is this phone one of them?' : 'Are these phones in that number?'}</legend>
            <div class="choices"><label class="choice"><input type="radio" name="counted" checked={counted} onChange={() => setCounted(true)} /><span>{known < n ? `${known} of these ${known === 1 ? 'is' : 'are'}` : `Yes, counted already`}</span></label>
              <label class="choice"><input type="radio" name="counted" checked={!counted} onChange={() => setCounted(false)} /><span>{n === 1 ? 'No, it is one more' : 'No, they come on top'}</span></label></div>
          </fieldset>
        )}
        {mixed && <p class="notice">{f.no_customs ? `This phone is not mjamrak, and the others of ${p.name_en} are not marked so. Better make a new product for it.` : `The phones of ${p.name_en} are not mjamrak, and this one is mjamrak. Better make a new product for it.`}</p>}
        {message && <Note>{message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">{piece && <>In stock: <b>{piece.stock}</b>{more > 0 && <> becomes <b>{piece.stock + more}</b></>}</>}</p><button class="btn lime" disabled={busy || !piece}>{busy ? 'Saving' : 'Save'}</button></footer>
      </form>
    </dialog>
  );
}

/** Under Settings, for the owner: links the two, once. */
export function LedgerSettings({ data, save }: Part) {
  const { busy, message, fields, form, run } = useSubmit();
  const link = data.ledger?.link;
  // Before the first look nobody has to hear that the mail is not confirmed: it is on its way.
  const [looked, setLooked] = useState(false);
  const waiting = ledgerWork(data).waiting.length;
  // The ledger only says these to a login whose email is confirmed.
  const confirmed = Boolean(link?.problem && ['not_added', 'not_allowed', 'no_list'].includes(link.problem));
  const start = (e: SubmitEvent) => {
    e.preventDefault();
    const { email } = values(form.current!);
    void run(async () => { await save({ path: 'ledger', type: 'start', email }); setLooked(false); say('The mail is on its way'); });
  };
  const stop = async () => {
    if (await ask({ title: 'Stop the link with your ledger?', text: 'Phones that are in the shop stay there, but selling one in your ledger does not take it out any more. In your ledger, turn off the website under Employee management too.', yes: 'Stop the link' }))
      attempt(() => save({ path: 'ledger', type: 'stop' }), 'The link is stopped');
  };
  const check = <button class={`btn ${link?.lookedAt && waiting ? 'quiet' : 'lime'}`} type="button" disabled={busy} onClick={() => void run(async () => { await look(save); setLooked(true); })}>{busy ? 'Looking' : link?.lookedAt ? 'Look now' : 'Check now'}</button>;
  const quit = <button class="btn quiet" type="button" disabled={busy} onClick={() => void stop()}>{link?.lookedAt ? 'Stop the link' : 'Start over'}</button>;
  return (
    <section><h2>Your ledger</h2>
      <p>Phones you add in your ledger show up in this desk by themselves. You add the price and the photos, and they are in the shop. When you sell one in your ledger, it leaves the shop, so nobody buys it twice. When the site sells one, your ledger is asked to write it down.</p>
      {!link && <>
        <form method="post" class="dk-form" ref={form} noValidate onSubmit={start}>
          <div class="dk-wide"><Field label="An email address for the website" name="email" type="email" autocomplete="off" placeholder="yourname+website@gmail.com" hint="Your ledger wants another address than your own. With Gmail, write +website before the @: the mail still arrives in your own inbox." error={fields.email} /></div>
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'One moment' : 'Connect your ledger'}</button></p>
        </form>
      </>}
      {link && !link.lookedAt && (
        <div class="dk-here"><p><b>{confirmed ? 'Two things are left to do' : 'Three things are left to do'}</b></p>
          <ol class="dk-steplist">
            <li data-done={confirmed || undefined}>Open the mail your ledger sent to {link.email}, and tap the link in it. {!confirmed && <>It can take a minute. If it is not in the inbox, look in Spam: the sender begins with noreply. <button class="link" type="button" onClick={() => attempt(() => save({ path: 'ledger', type: 'mail' }), 'The mail is on its way again')}>Send it again</button></>}</li>
            <li>In your ledger, open <b>Employee management</b> and tap <b>Add employee</b>. Write <b>Website</b> as the name and <b>{link.email}</b> as the email. <button class="link" type="button" onClick={() => attempt(() => navigator.clipboard.writeText(link.email!), 'The email is copied')}>Copy the email</button><br />Leave <b>Active</b> on, tick <b>Sell phone</b>, <b>Money in</b> and <b>Money out</b>, and save.</li>
            <li>Come back here and tap <b>Check now</b>.</li>
          </ol>
          {link.problem && (looked || link.problem !== 'not_verified') && <p class="notice" role="status">{troubles[link.problem]}</p>}
          {message && <Note>{message}</Note>}
          <p class="dk-links">{check}{quit}</p>
        </div>
      )}
      {link?.lookedAt && (
        <div class="dk-here" data-on={!link.problem || undefined}><p><b>{link.problem ? 'The site cannot see your ledger' : 'Your ledger is connected'}</b></p>
          <p>{link.problem ? `${troubles[link.problem]} It last saw it ${ago(link.lookedAt)}.` : `The site looked ${ago(link.lookedAt)} and found ${some(data.ledger!.phones.filter((f) => !f.gone_at).length, 'phone')}. It looks again every 15 minutes, when somebody opens this desk, and before a customer orders one.`}</p>
          {message && <Note>{message}</Note>}
          <p class="dk-links">{waiting > 0 && <a class="btn lime" href={linkTo('Products', 'ledger')}>See your phones</a>}{check}<a class="btn quiet" href="#Ledger">Compare the two</a>{quit}</p>
        </div>
      )}
      {link?.lookedAt && (
        <div class="dk-maywrite"><h3>What your ledger lets the website ask for</h3>
          <ul class="dk-sum">{([['phoneSale', 'Sell phone', 'A phone that was sold on the site'], ['income', 'Money in', 'Accessories, repairs and delivery'], ['expense', 'Money out', 'Stock you buy, written there as Buy stock, and money you give back']] as const).map(([key, tick, text]) => <li key={key}><span><b>{tick}</b><small>{text}</small></span><span class="dk-status" data-kind={link.allowed.includes(key) ? 'new' : 'gone'}>{link.allowed.includes(key) ? 'Yes' : 'Not ticked'}</span></li>)}</ul>
          {link.allowed.length < 3 && <p class="soft">To change this, open the website under Employee management in your ledger, tick what is missing, save, and tap Look now here.</p>}
        </div>
      )}
      <p class="soft">The site reads the phones you have in stock: the model, IMEI, storage, colour, battery and the price you ask. It never sees what a phone cost you there, your cash or your customers. What it sends is a request, like one from an employee: nothing changes in your ledger until you approve it. The sale of a phone comes with the name and number of who bought it, for the receipt. Customers never see an IMEI.</p>
    </section>
  );
}
