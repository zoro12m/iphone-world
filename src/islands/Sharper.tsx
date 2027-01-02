import { useState } from 'preact/hooks';
import { sharper, upload } from '~/client/photos';
import { isOld } from '~/lib/photo-size';
import { Note, useSubmit } from './ui';

/** The photos this device has looked at and found as sharp as they can be, so nobody is asked about them again. */
const KEY = 'iw-sharp-enough';
const fine = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') ?? []; } catch { return []; } };
const remember = (url: string) => { try { localStorage.setItem(KEY, JSON.stringify([...fine(), url].slice(-300))); } catch { /* Then it is asked again. */ } };

interface Props { photos: { url: string; free?: boolean }[]; onBusy?(on: boolean): void; onDone(was: string, url: string): void }
/** Photos that were added before the desk could make them sharper: one tap does all of them. They change here first, and for customers once somebody saves. */
export function Sharper({ photos, onBusy, onDone }: Props) {
  const [looked, setLooked] = useState(fine), left = photos.filter((p) => isOld(p.url) && !looked.includes(p.url));
  const [doing, setDoing] = useState(''), [says, setSays] = useState(''), { busy, message, run } = useSubmit();
  const go = () => void run(async () => {
    let n = 0, cannot = 0;
    setSays('');
    onBusy?.(true);
    try {
      for (const [i, { url, free }] of left.entries()) {
        const at = left.length > 1 ? `, photo ${i + 1} of ${left.length}` : '';
        setDoing(`Looking at it${at}`);
        const made = await sharper(url, Boolean(free), (part) => setDoing(`${part}${at}`));
        if (made === 'cannot') { cannot++; continue; }
        if (made === 'fine') remember(url); else { onDone(url, await upload(made)); n++; }
        setLooked((was) => [...was, url]);
      }
      setSays(n ? `${n === 1 ? 'One photo is' : `${n} photos are`} sharper now. Look at ${n === 1 ? 'it' : 'them'}, then save.`
        : cannot ? 'This device could not do it. Try it once more, or on a computer or a newer phone.' : `${left.length === 1 ? 'It is' : 'They are'} as sharp as a photo of this size can be.`);
    } finally { setDoing(''); onBusy?.(false); }
  });
  if (!left.length && !says && !message) return null;
  return (
    <div class="dk-sharper">
      {left.length > 0 && !doing && <p class="dk-links"><span>{left.length === 1 ? 'One photo here is' : `${left.length} photos here are`} from before the shop could make photos sharper.</span><button class="btn small" type="button" disabled={busy} onClick={go}>Make {left.length === 1 ? 'it' : 'them'} sharper</button></p>}
      {doing && <p class="dk-making" role="status"><b>{doing}</b></p>}
      {says && <p class="soft" role="status">{says}</p>}
      {message && <Note>{message}</Note>}
    </div>
  );
}
