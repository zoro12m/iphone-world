import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { makePost, type Shape } from '~/client/post';
import { ownAddress } from '~/client/photos';
import { postLines, postText } from '~/lib/post';
import { say } from './desk-parts';
import type { DeskProduct } from './desk-types';
import { Note } from './ui';

/** A licensed photo shows the same model. The words say so, like the page of the product does. */
const isOurs = (url: string) => !url.startsWith('/photos/');

/** A picture of a product that is ready to post, with the words for it. It is made on this device, from what is saved. */
export function DeskPost({ product: p, onClose }: { product: DeskProduct; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const photos = p.images.length ? p.images.map((i) => ownAddress(i.url)) : p.photo ? [p.photo.replace(/-500(?=\.webp$)/, '')] : [];
  const [photo, setPhoto] = useState(photos[0] ?? '');
  const [shape, setShape] = useState<Shape>('post');
  const [priced, setPriced] = useState(!p.price_on_request);
  const link = `${location.origin}/shop/${p.slug}`, made = () => postText(p, link, priced, isOurs(photo));
  const [words, setWords] = useState(made), typed = useRef(false);
  const [picture, setPicture] = useState<{ file: File; url: string } | null>(null);
  const [message, setMessage] = useState('');
  useLayoutEffect(() => box.current?.showModal(), []);
  useEffect(() => { if (!typed.current) setWords(made()); }, [priced, photo]);
  useEffect(() => {
    let on = true, url = '';
    setMessage('');
    makePost(photo, postLines(p), shape, priced).then((blob) => {
      if (!on) return;
      url = URL.createObjectURL(blob);
      setPicture({ file: new File([blob], `${p.slug}-${shape}.jpg`, { type: 'image/jpeg' }), url });
    }).catch(() => on && setMessage('The picture could not be made. Check the connection, then open this again.'));
    return () => { on = false; if (url) URL.revokeObjectURL(url); };
  }, [photo, shape, priced]);

  const canShare = Boolean(picture && navigator.canShare?.({ files: [picture.file] }));
  const copy = (quiet = false) => navigator.clipboard.writeText(words).then(() => say(quiet ? 'The words are copied. Paste them under the picture' : 'Copied'), () => { if (!quiet) setMessage('This browser does not let us copy. Select the words and copy them.'); });
  // Instagram takes the picture and leaves the words behind, so they are copied first.
  const share = async () => { await copy(true); await navigator.share({ files: [picture!.file] }).catch(() => {}); };
  return (
    <dialog class="dk-move dk-post" ref={box} onClose={onClose} aria-labelledby="dk-post-title">
      <div>
        <header><h2 id="dk-post-title">Picture to post</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <div class="dk-posted" data-shape={shape}>{picture && <img src={picture.url} alt={`The picture to post of ${p.name_en}`} />}</div>
        <div class="choices">{([['post', 'Post'], ['story', 'Story']] as const).map(([v, label]) => <label class="choice" key={v}><input type="radio" name="shape" checked={shape === v} onChange={() => setShape(v)} /><span>{label}</span></label>)}</div>
        {!p.price_on_request && <label class="dk-check"><input type="checkbox" checked={priced} onChange={() => setPriced(!priced)} />Show the price</label>}
        {photos.length > 1 && <div class="dk-post-pics" role="group" aria-label="Which photo?">{photos.map((url, i) => <button key={url} type="button" aria-pressed={url === photo} aria-label={`Photo ${i + 1}`} onClick={() => setPhoto(url)}><img src={url} alt="" loading="lazy" /></button>)}</div>}
        <label class="field"><span>Words for it</span><textarea rows={7} maxLength={2000} value={words} onInput={(e) => { typed.current = true; setWords((e.target as HTMLTextAreaElement).value); }} /></label>
        {message && <Note>{message}</Note>}
        <footer class="dk-links">{canShare && <button class="btn lime" type="button" onClick={() => void share()}>Share it</button>}
          {picture && <a class={`btn ${canShare ? 'quiet' : 'lime'}`} href={picture.url} download={picture.file.name}>Save the picture</a>}<button class="btn quiet" type="button" onClick={() => void copy()}>Copy the words</button></footer>
      </div>
    </dialog>
  );
}
