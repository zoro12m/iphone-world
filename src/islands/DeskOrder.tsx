import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { money } from '~/lib/money';
import { listed, pieceName, same } from '~/lib/pieces';
import type { Piece, Quote, Receipt } from '~/lib/types';
import { ask, say, unsaved } from './desk-parts';
import { Picker } from './DeskScan';
import { nameOf, type DeskProduct, type Go, type Part } from './desk-types';
import { Field, Note, useSubmit, values } from './ui';

/** An order somebody began to write down. It stays in this tab until it is saved or thrown away, so a phone call or a closed page loses nothing. */
interface Draft { lines: { slug: string; piece: string; qty: string }[]; way: 'cod' | 'pickup'; zone: number | null; name: string; phone: string; city: string; address: string; note: string }
const DRAFT = 'iw-desk-order';
const readDraft = (): Partial<Draft> => { try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') ?? {}; } catch { return {}; } };
/** Begins one for somebody the desk knows already. The form opens with it. */
export const startOrder = (d: Partial<Draft>) => { try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch { /* They type it. */ } };
export const dropDraft = () => { try { sessionStorage.removeItem(DRAFT); } catch { /* Nothing was kept. */ } };

interface Line { id: number; product: DeskProduct; piece: string; qty: string }
const keyOf = (x: { storage: string; color: string }) => `${x.storage}|${x.color}`;
/** What can be ordered of a product: everything that is there, or every colour and size of a pre-order. */
const choicesOf = (p: DeskProduct) => listed(p).filter((x) => p.preorder || x.stock > 0);

/** An order somebody made by chat or by phone, written down by staff. The database knows the prices, as for every other order. */
export default function NewOrder({ data, save, go, onClose }: Part & { go: Go; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [begun, setBegun] = useState(readDraft);
  const [lines, setLines] = useState<Line[]>(() => (begun.lines ?? []).flatMap((l, i) => { const product = data.products.find((p) => p.slug === l.slug && p.active); return product ? [{ id: i + 1, product, piece: l.piece, qty: l.qty }] : []; }));
  const [way, setWay] = useState<'cod' | 'pickup'>(begun.way ?? 'cod');
  const [zone, setZone] = useState<number | null>(begun.zone ?? null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // One key for this window, so a second try after a lost connection never makes a second order.
  const key = useMemo(() => crypto.randomUUID(), []);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);

  const zones = data.zones.filter((z) => z.active);
  const add = (p: DeskProduct, piece?: Pick<Piece, 'storage' | 'color'>) => {
    const choices = choicesOf(p), one = choices.length === 1 ? choices[0] : piece && choices.find((x) => same(x, piece));
    // The same one again is one more of it, on the line that is there.
    const there = one && lines.find((l) => l.product.id === p.id && l.piece === keyOf(one));
    if (there) return change(there.id, { qty: String((Number(there.qty) || 0) + 1) });
    setLines([...lines, { id: Math.max(0, ...lines.map((l) => l.id)) + 1, product: p, piece: one ? keyOf(one) : '', qty: '1' }]);
  };
  const change = (id: number, patch: Partial<Line>) => setLines(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const items = lines.flatMap((l) => {
    const piece = choicesOf(l.product).find((x) => keyOf(x) === l.piece), qty = Number(l.qty);
    return piece && Number.isInteger(qty) && qty > 0 ? [{ slug: l.product.slug, qty, storage: piece.storage || null, color: piece.color || null }] : [];
  });
  /** What stands in the way of a line: more than there are of it, all lines about the same piece together. Said while it is typed, not only at the end. */
  const tooMany = (l: Line) => {
    const piece = l.product.preorder ? undefined : choicesOf(l.product).find((x) => keyOf(x) === l.piece);
    const all = lines.reduce((n, x) => n + (x.product.id === l.product.id && x.piece === l.piece ? Number(x.qty) || 0 : 0), 0);
    return piece && all > piece.stock ? `You have only ${piece.stock} in stock.` : all > 10 ? 'One order takes 10 of a kind at most.' : '';
  };
  const complete = lines.length > 0 && items.length === lines.length && !lines.some(tooMany);
  const asked = JSON.stringify({ items, payment_method: way, zone_id: way === 'cod' ? zone : null });
  useEffect(() => {
    if (!complete) { setQuote(null); setProblem(null); return; }
    let current = true;
    const t = setTimeout(() => send<Quote>('quote', JSON.parse(asked)).then((q) => { if (current) { setQuote(q); setProblem(null); } }, (e: SendError) => { if (current) { setQuote(null); setProblem(e.message); } }), 250);
    return () => { current = false; clearTimeout(t); };
  }, [asked, complete]);

  const keep = () => {
    const v = values(form.current!);
    if (filled()) startOrder({ lines: lines.map((l) => ({ slug: l.product.slug, piece: l.piece, qty: l.qty })), way, zone, name: v.name, phone: v.phone, city: v.city ?? begun.city ?? '', address: v.address ?? begun.address ?? '', note: v.note });
  };
  useEffect(keep, [lines, way, zone]);
  const fresh = () => { dropDraft(); setBegun({}); setLines([]); setWay('cod'); setZone(null); form.current?.reset(); };

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const wrong = (field: string, text: string) => new SendError(text, 'check_fields', { [field]: text });
      if (!lines.length) throw wrong('find', 'Add what they want first.');
      const much = lines.map((l) => tooMany(l) && `${nameOf(l.product)}: ${tooMany(l)}`).find(Boolean);
      if (much) throw wrong('piece', much);
      if (!complete) throw wrong('piece', 'Choose the colour, the size and how many.');
      if (way === 'cod' && zones.length && !zone) throw wrong('zone_id', 'Choose a delivery area.');
      if (!quote) throw new SendError(problem ?? 'The total is not there yet. Try again.', 'quote');
      const { number } = await save<Receipt>({ path: 'orders', key, ...JSON.parse(asked), name: v.name, phone: v.phone, city: v.city ?? '', address: v.address ?? '', admin_note: v.note, expected_total: Number(quote.total) });
      say(`${number} is written down`);
      dropDraft();
      box.current?.close();
      go('Orders', '', number);
    });
  };
  const filled = () => { const v = values(form.current!); return lines.length > 0 || [v.name, v.phone, v.city, v.address, v.note].some(Boolean); };
  const leave = async () => { if (!filled() || await ask(unsaved)) { dropDraft(); box.current?.close(); } };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} onCancel={(e) => { if (e.target === box.current && filled()) { e.preventDefault(); void leave(); } }} aria-labelledby="dk-order-title">
      <form method="post" ref={form} noValidate onSubmit={submit} onInput={keep}>
        <header><h2 id="dk-order-title">New order</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <p class="soft">For somebody who ordered by chat or by phone. It takes the pieces out of stock and gets a reference they can follow. Something they take home right away goes under Products, Sell.</p>
        {Boolean(begun.lines?.length || begun.name) && <p class="notice good">This is the order you began. <button class="link" type="button" onClick={fresh}>Start with an empty one</button></p>}

        <Picker products={data.products.filter((p) => p.active)} label="What do they want?" name="find" autofocus error={fields.find} off={(p) => !choicesOf(p).length} onPick={add} none={() => <p class="soft">Nothing in the shop matches that.</p>}
          side={(p) => (!choicesOf(p).length ? 'Sold out' : p.price_on_request ? 'Price to agree' : money(Number(p.price)))} />
        {lines.length > 0 && (
          <ul class="dk-lines">{lines.map((l) => {
            const choices = choicesOf(l.product);
            const at = quote?.lines.find((q) => q.slug === l.product.slug && same({ storage: q.storage ?? '', color: q.color ?? '' }, { storage: l.piece.split('|')[0], color: l.piece.split('|')[1] ?? '' }));
            return (
              <li key={l.id}><b>{nameOf(l.product)}</b>
                <button class="link" type="button" aria-label={`Remove ${l.product.name_en}`} onClick={() => setLines(lines.filter((x) => x.id !== l.id))}>Remove</button>
                {choices.length > 1 && <label class="field"><span class="sr">Which {l.product.name_en}?</span><select name="piece" value={l.piece} aria-invalid={fields.piece && !l.piece ? 'true' : undefined} onChange={(e) => change(l.id, { piece: (e.target as HTMLSelectElement).value })}><option value="">Choose which one</option>{choices.map((x) => <option value={keyOf(x)} key={keyOf(x)}>{pieceName(x)}{l.product.preorder ? '' : `, ${x.stock} in stock`}</option>)}</select></label>}
                <label class="field dk-qty"><span class="sr">How many {l.product.name_en}?</span><input type="number" min="1" max="10" step="1" inputMode="numeric" value={l.qty} aria-invalid={tooMany(l) ? 'true' : undefined} onInput={(e) => change(l.id, { qty: (e.target as HTMLInputElement).value })} /></label>
                <span class="num">{at ? at.price_on_request ? 'To agree' : money(Number(at.unit_price) * at.qty) : ''}</span>
                {tooMany(l) && <p class="error" role="status">{tooMany(l)}</p>}</li>
            );
          })}</ul>
        )}
        {fields.piece && !complete && <p class="error">{fields.piece}</p>}

        <fieldset><legend class="label">How do they get it?</legend><div class="choices">{([['cod', 'We deliver it'], ['pickup', 'They pick it up']] as const).map(([w, label]) => <label class="choice" key={w}><input type="radio" name="way" checked={way === w} onChange={() => setWay(w)} /><span>{label}</span></label>)}</div></fieldset>
        {way === 'cod' && zones.length > 0 && (
          <fieldset><legend class="label">Delivery area</legend><div class="choices">{zones.map((z) => <label class="choice" key={z.id}><input type="radio" name="zone" checked={zone === z.id} aria-invalid={fields.zone_id ? 'true' : undefined} onChange={() => setZone(z.id)} /><span>{z.name_en}<small class="num">{money(Number(z.fee))}</small></span></label>)}</div>{fields.zone_id && <p class="error">{fields.zone_id}</p>}</fieldset>
        )}
        <div class="dk-half">
          <Field label="Their name" name="name" autocomplete="off" maxLength={80} defaultValue={begun.name} error={fields.name} />
          <Field label="Their phone number" name="phone" type="tel" inputMode="tel" autocomplete="off" defaultValue={begun.phone} error={fields.phone} />
          {way === 'cod' && <Field label="Town or city" name="city" autocomplete="off" maxLength={80} defaultValue={begun.city} error={fields.city} />}
          {way === 'cod' && <Field label="Street, building and floor" name="address" autocomplete="off" maxLength={300} defaultValue={begun.address} error={fields.address} />}
        </div>
        <Field label="Note for the team (optional)" name="note" maxLength={500} defaultValue={begun.note} placeholder="Ordered on WhatsApp, call before 6" error={fields.admin_note} />
        {(problem || (message && !Object.keys(fields).length)) && <Note>{problem ?? message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">{quote && <>Total: <b>{money(Number(quote.total))}</b>{Number(quote.delivery_fee) > 0 && `, with ${money(Number(quote.delivery_fee))} delivery`}</>}</p><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the order'}</button></footer>
      </form>
    </dialog>
  );
}
