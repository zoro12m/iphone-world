import { useEffect, useRef, useState } from 'preact/hooks';
import { addToBag } from '~/client/bag';
import { send } from '~/client/send';
import { money } from '~/lib/money';
import type { Color } from '~/lib/types';
import { Field, Note, useCount, useSubmit, values } from './ui';
import './buy.css';

interface Props {
  product: {
    slug: string; name: string; price: number; compareAt: number | null; stock: number; preorder: boolean; priceOnRequest: boolean;
    storageOptions: string[]; storagePrices: Record<string, number>; colors: Color[]; image: string | null; phone: boolean;
  };
}

const sweep = (color: Color) => {
  // Drawn products: paint the new colour on the top layer and sweep it across.
  const coats = [...document.querySelectorAll<HTMLElement>('[data-coat]')];
  if (coats.length === 2) {
    const [under, over] = coats;
    over.getAnimations().forEach((a) => a.finish());
    over.style.setProperty('--c', color.hex);
    const settle = () => under.style.setProperty('--c', color.hex);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return settle();
    over.animate([{ clipPath: 'circle(0% at 0% 115%)' }, { clipPath: 'circle(165% at 0% 115%)' }], { duration: 560, easing: 'cubic-bezier(0.77,0,0.175,1)' }).onfinish = settle;
    return;
  }
  document.querySelector(`[data-photo][data-color="${CSS.escape(color.name)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
};

export default function Buy({ product: p }: Props) {
  const [color, setColor] = useState(p.colors[0] ?? null);
  const [storage, setStorage] = useState(p.storageOptions[0] ?? null);
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  const price = storage ? Number(p.storagePrices[storage] ?? p.price) : p.price;
  const shown = useCount(price);
  const available = p.preorder || p.stock > 0;

  const pick = (c: Color) => {
    setColor(c);
    sweep(c);
  };
  useEffect(() => {
    const wanted = new URLSearchParams(location.search).get('colour');
    const found = p.colors.find((c) => c.name === wanted);
    if (found && found !== p.colors[0]) {
      setColor(found);
      document.querySelectorAll<HTMLElement>('[data-coat]').forEach((el) => el.style.setProperty('--c', found.hex));
    }
  }, []);

  const add = () => {
    addToBag({ slug: p.slug, name: p.name, price, priceOnRequest: p.priceOnRequest, image: p.image, storage, color: color?.name ?? null, hex: color?.hex ?? null, qty: 1 });
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2600);
  };

  return (
    <div class="buy">
      <p class="buy-price num">
        <span aria-hidden="true">{p.priceOnRequest ? 'Ask for price' : money(shown)}</span>
        <span class="sr" aria-live="polite">{p.priceOnRequest ? 'Ask for price' : money(price)}</span>
        {!p.priceOnRequest && p.compareAt && p.compareAt > price ? <s>{money(Number(p.compareAt))}</s> : null}
      </p>
      {p.colors.length > 0 && (
        <fieldset>
          <legend><b>Colour</b> {color?.name}</legend>
          <div class="swatches">
            {p.colors.map((c) => (
              <label class="swatch" style={{ '--c': c.hex }} key={c.name}><input type="radio" name="colour" checked={color?.name === c.name} onChange={() => pick(c)} /><span /><span class="sr">{c.name}</span></label>
            ))}
          </div>
        </fieldset>
      )}
      {p.storageOptions.length > 0 && (
        <fieldset>
          <legend><b>Storage</b></legend>
          <div class="choices">
            {p.storageOptions.map((s) => {
              const extra = Number(p.storagePrices[s] ?? p.price);
              return <label class="choice" key={s}><input type="radio" name="storage" checked={storage === s} onChange={() => setStorage(s)} /><span>{s}{!p.priceOnRequest && p.storageOptions.length > 1 && <small class="num">{money(extra)}</small>}</span></label>;
            })}
          </div>
        </fieldset>
      )}
      {available ? (
        <div class="buy-go">
          <button class="btn lime wide add" type="button" onClick={add} data-added={added}>
            <span class="a">{p.preorder ? 'Pre-order' : 'Add to bag'}</span>
            <span class="b" aria-hidden={!added}><svg viewBox="0 0 24 24" width="22" height="22"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>In your bag</span>
          </button>
          <a class="btn wide" href="/checkout" onClick={() => !added && add()}>Buy now</a>
          {!p.preorder && p.stock <= 2 && <p class="soft">{p.stock === 1 ? 'One left.' : 'Two left.'}</p>}
        </div>
      ) : <StockAlert slug={p.slug} />}
      <p class="sr" role="status">{added ? `${p.name} is in your bag` : ''}</p>
    </div>
  );
}

function StockAlert({ slug }: { slug: string }) {
  const [done, setDone] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  if (done) return <p class="notice good" role="status">Saved. We will message you when it is back.</p>;
  return (
    <form class="buy-alert" ref={form} noValidate onSubmit={(e) => {
      e.preventDefault();
      const { phone } = values(e.currentTarget as HTMLFormElement);
      void run(async () => { await send('stock-alerts', { slug, phone }); setDone(true); });
    }}>
      <p><b>Sold out for now.</b> Leave your number and we will message you when it is back.</p>
      <Field label="Phone number" name="phone" type="tel" inputMode="tel" autocomplete="tel" error={fields.phone} required />
      {message && !fields.phone && <Note>{message}</Note>}
      <button class="btn wide" disabled={busy}>{busy ? 'Saving' : 'Tell me when it is back'}</button>
    </form>
  );
}
