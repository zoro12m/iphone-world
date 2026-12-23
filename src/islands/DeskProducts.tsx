import { useEffect, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { money } from '~/lib/money';
import type { Color } from '~/lib/types';
import type { DeskData, Save } from './Desk';
import { Note, useSubmit } from './ui';

export interface DeskProduct {
  id: number; slug: string; name_en: string; description_en: string; category_id: number | null; price: number; cost_price: number | null;
  stock: number; low_stock_threshold: number | null; active: boolean; featured: boolean; condition: 'new' | 'used' | 'refurbished';
  storage_options: string[]; storage_prices: Record<string, number>; colors: Color[]; images: { url: string; color: string | null; model?: string | null }[];
}
type Draft = Omit<DeskProduct, 'id' | 'slug' | 'low_stock_threshold' | 'price' | 'cost_price' | 'stock' | 'storage_options' | 'storage_prices'> & {
  id: number | null; price: string; cost_price: string; stock: string; sizes: { size: string; price: string }[];
};

const blank: Draft = { id: null, name_en: '', description_en: '', category_id: null, price: '', cost_price: '', stock: '1', active: true, featured: false, condition: 'new', sizes: [], colors: [], images: [] };
const edit = (p: DeskProduct): Draft => ({
  id: p.id, name_en: p.name_en, description_en: p.description_en, category_id: p.category_id, active: p.active, featured: p.featured, condition: p.condition, colors: p.colors, images: p.images,
  price: String(Number(p.price)), cost_price: p.cost_price == null ? '' : String(Number(p.cost_price)), stock: String(p.stock),
  sizes: p.storage_options.map((size) => ({ size, price: p.storage_prices[size] == null ? '' : String(p.storage_prices[size]) })),
});

/** Shrinks a phone photo to web size before it is sent, so uploads are quick and storage stays free. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => { throw new SendError('That file is not a photo we can read. Use a JPG or PNG.', 'photo'); });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.84));
  if (!blob) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
  return blob;
}

async function upload(file: File): Promise<string> {
  const photo = await shrink(file);
  const res = await fetch('/api/staff/photo', { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo }).catch(() => null);
  const result = (await res?.json().catch(() => null)) as { url?: string; message?: string } | null;
  if (!res?.ok || !result?.url) throw new SendError(result?.message ?? 'The photo did not upload. Try again.', 'photo');
  return result.url;
}

export default function Products({ data, save }: { data: DeskData; save: Save }) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState<Draft | null>(null);
  const wanted = new Map<number, number>();
  for (const a of data.alerts) wanted.set(a.product_id, (wanted.get(a.product_id) ?? 0) + 1);
  const found = data.products.filter((p) => p.name_en.toLowerCase().includes(text.toLowerCase().trim()));
  return (
    <>
      <div class="dk-find">
        <label class="field"><span class="sr">Find a product</span><input type="search" placeholder="Find a product" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <button class="btn lime" type="button" onClick={() => setOpen(blank)}>Add a product</button>
      </div>
      {!found.length && <p class="soft">{data.products.length ? 'Nothing matches that.' : 'No products yet. Add the first one.'}</p>}
      <ul class="dk-list dk-products">
        {found.map((p) => (
          <li key={p.id}><button type="button" onClick={() => setOpen(edit(p))}>
            {p.images[0] ? <img src={p.images[0].url} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}
            <span class="dk-title"><b>{p.name_en}</b><small>{[p.condition !== 'new' && 'Pre-owned', !p.active && 'Hidden from the shop', wanted.get(p.id) && `${wanted.get(p.id)} waiting for it`].filter(Boolean).join(', ')}</small></span>
            <span class="dk-status" data-low={p.stock <= (p.low_stock_threshold ?? 2)}>{p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}</span><strong class="num">{money(Number(p.price))}</strong>
          </button></li>
        ))}
      </ul>
      {open && <Editor draft={open} data={data} save={save} onClose={() => setOpen(null)} />}
    </>
  );
}

function Editor({ draft, data, save, onClose }: { draft: Draft; data: DeskData; save: Save; onClose(): void }) {
  const [d, setD] = useState(draft);
  const [uploading, setUploading] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, form, run } = useSubmit();
  useEffect(() => box.current?.showModal(), []);
  const set = (patch: Partial<Draft>) => setD((now) => ({ ...now, ...patch }));
  const text = (key: 'name_en' | 'price' | 'cost_price' | 'stock') => ({ value: d[key], onInput: (e: Event) => set({ [key]: (e.target as HTMLInputElement).value }) });
  const at = <T,>(list: T[], i: number, patch: Partial<T>) => list.map((x, n) => (n === i ? { ...x, ...patch } : x));
  const without = <T,>(list: T[], i: number) => list.filter((_, n) => n !== i);

  const add = (files: FileList | null) => void run(async () => {
    for (const file of [...(files ?? [])]) {
      setUploading((n) => n + 1);
      try {
        const url = await upload(file);
        setD((now) => ({ ...now, images: [...now.images, { url, color: null }] }));
      } finally {
        setUploading((n) => n - 1);
      }
    }
  });

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      const sizes = d.sizes.filter((s) => s.size.trim());
      if (!d.name_en.trim()) throw new SendError('Enter a product name.', 'form');
      if (d.price.trim() === '' || Number.isNaN(Number(d.price))) throw new SendError('Enter a price.', 'form');
      if (!Number.isInteger(Number(d.stock))) throw new SendError('Enter how many you have in stock.', 'form');
      await save({
        type: 'product', id: d.id,
        product: {
          name_en: d.name_en, description_en: d.description_en, category_id: d.category_id, price: Number(d.price), cost_price: d.cost_price.trim() === '' ? null : Number(d.cost_price),
          stock: Number(d.stock), active: d.active, featured: d.featured, condition: d.condition, storage_options: sizes.map((s) => s.size.trim()),
          storage_prices: Object.fromEntries(sizes.filter((s) => s.price.trim() !== '').map((s) => [s.size.trim(), Number(s.price)])),
          colors: d.colors.filter((c) => c.name.trim()), images: d.images,
        },
      });
      onClose();
    });
  };

  return (
    <dialog class="dk-edit" ref={box} onClose={onClose} aria-label={d.id ? `Edit ${draft.name_en}` : 'Add a product'}>
      <form method="post" onSubmit={submit} ref={form} noValidate>
        <header><h2>{d.id ? draft.name_en : 'Add a product'}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <label class="field"><span>Name</span><input {...text('name_en')} /></label>
        <div class="dk-3">
          <label class="field"><span>Price in $</span><input type="number" min="0" step="any" inputMode="decimal" {...text('price')} /></label>
          <label class="field"><span>In stock</span><input type="number" min="0" inputMode="numeric" {...text('stock')} /></label>
          <label class="field"><span>Your cost (private)</span><input type="number" min="0" step="any" inputMode="decimal" {...text('cost_price')} /></label>
        </div>
        <div class="dk-3">
          <label class="field"><span>Category</span><select value={d.category_id ?? ''} onChange={(e) => set({ category_id: Number((e.target as HTMLSelectElement).value) || null })}><option value="">None</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}</select></label>
          <label class="field"><span>Condition</span><select value={d.condition} onChange={(e) => set({ condition: (e.target as HTMLSelectElement).value as Draft['condition'] })}><option value="new">New</option><option value="used">Pre-owned</option><option value="refurbished">Refurbished</option></select></label>
        </div>
        <label class="field"><span>Short description</span><textarea value={d.description_en} onInput={(e) => set({ description_en: (e.target as HTMLTextAreaElement).value })} /></label>

        <fieldset><legend class="label">Photos</legend>
          <ul class="dk-photos">
            {d.images.map((img, i) => (
              <li key={img.url}><img src={img.url} alt={`Photo ${i + 1}`} />
                {d.colors.length > 0 && <label><span class="sr">Colour in photo {i + 1}</span><select value={img.color ?? ''} onChange={(e) => set({ images: at(d.images, i, { color: (e.target as HTMLSelectElement).value || null }) })}><option value="">Any colour</option>{d.colors.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>}
                <span>{i > 0 ? <button class="link" type="button" onClick={() => set({ images: [img, ...without(d.images, i)] })}>Make first</button> : <b>First</b>}<button class="link" type="button" onClick={() => set({ images: without(d.images, i) })}>Remove</button></span></li>
            ))}
            <li class="dk-add"><label><input type="file" accept="image/*" multiple onChange={(e) => { const input = e.target as HTMLInputElement; add(input.files); input.value = ''; }} /><span>{uploading ? 'Uploading' : 'Add photos'}</span></label></li>
          </ul>
        </fieldset>

        <fieldset><legend class="label">Storage sizes</legend>
          {d.sizes.map((s, i) => <div class="dk-line" key={i}><input aria-label="Size" placeholder="256GB" value={s.size} onInput={(e) => set({ sizes: at(d.sizes, i, { size: (e.target as HTMLInputElement).value }) })} /><input aria-label={`Price for ${s.size || 'this size'}`} type="number" min="0" step="any" placeholder="Same price" value={s.price} onInput={(e) => set({ sizes: at(d.sizes, i, { price: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ sizes: without(d.sizes, i) })}>Remove</button></div>)}
          <button class="btn small quiet" type="button" onClick={() => set({ sizes: [...d.sizes, { size: '', price: '' }] })}>Add a size</button>
        </fieldset>
        <fieldset><legend class="label">Colours</legend>
          {d.colors.map((c, i) => <div class="dk-line" key={i}><input aria-label="Colour name" placeholder="Black" value={c.name} onInput={(e) => set({ colors: at(d.colors, i, { name: (e.target as HTMLInputElement).value }) })} /><input aria-label={`Shade of ${c.name || 'this colour'}`} type="color" value={c.hex} onInput={(e) => set({ colors: at(d.colors, i, { hex: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ colors: without(d.colors, i) })}>Remove</button></div>)}
          <button class="btn small quiet" type="button" onClick={() => set({ colors: [...d.colors, { name: '', hex: '#1c1c1c' }] })}>Add a colour</button>
        </fieldset>
        <div class="dk-toggles">
          <label class="dk-check"><input type="checkbox" checked={d.active} onChange={() => set({ active: !d.active })} />Show in the shop</label>
          <label class="dk-check"><input type="checkbox" checked={d.featured} onChange={() => set({ featured: !d.featured })} />Feature on the home page</label>
        </div>
        <footer>{message && <Note>{message}</Note>}<button class="btn lime" disabled={busy || uploading > 0}>{busy ? 'Saving' : 'Save product'}</button></footer>
      </form>
    </dialog>
  );
}
