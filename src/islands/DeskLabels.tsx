import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { qrCode } from '~/client/scan';
import { labelLink } from '~/lib/codes';
import { money } from '~/lib/money';
import { nameOf, type DeskProduct } from './desk-types';

/**
 * Labels for goods without a barcode of their own. The QR code is the address of the product: the desk knows what it is, and a customer who
 * scans it on the shelf sees the product in the shop.
 */
export function DeskLabels({ product: p, onClose }: { product: DeskProduct; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [many, setMany] = useState(String(Math.min(40, Math.max(1, p.stock))));
  const [price, setPrice] = useState(!p.price_on_request);
  const qr = useMemo(() => qrCode(labelLink(location.origin, p.slug)), [p.slug]);
  const n = Math.min(200, Math.max(0, Math.floor(Number(many)) || 0));
  useLayoutEffect(() => box.current?.showModal(), []);
  const label = (key?: number) => (
    <div class="dk-label" key={key}><svg viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label="QR code" shape-rendering="crispEdges"><path d={qr.path} /></svg><p><b>{nameOf(p)}</b><span>{p.code}</span>{price && <strong class="num">{money(Number(p.price))}</strong>}</p></div>
  );
  return (
    <dialog class="dk-move dk-labels" ref={box} onClose={onClose} aria-labelledby="dk-labels-title">
      <div>
        <header><h2 id="dk-labels-title">Print labels</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">For goods without a barcode of their own. Scan the label here to find, sell or receive them. A customer who scans it sees the product in the shop.</p>
        {label()}
        <div class="dk-half"><label class="field"><span>How many labels?</span><input type="number" min="1" max="200" step="1" inputMode="numeric" value={many} onInput={(e) => setMany((e.target as HTMLInputElement).value)} /></label>
          {!p.price_on_request && <label class="dk-check"><input type="checkbox" checked={price} onChange={() => setPrice(!price)} />Show the price</label>}</div>
        <footer><span /><button class="btn lime" type="button" disabled={!n} onClick={() => print()}>Print {n === 1 ? '1 label' : `${n} labels`}</button></footer>
      </div>
      <div class="dk-sheet" aria-hidden="true">{Array.from({ length: n }, (_, i) => label(i))}</div>
    </dialog>
  );
}
