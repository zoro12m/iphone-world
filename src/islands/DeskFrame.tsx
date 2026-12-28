import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { moveFrame, type Frame, type Grip } from '~/lib/cutout';

const corners: [Grip, string][] = [['nw', 'Top left corner'], ['ne', 'Top right corner'], ['sw', 'Bottom left corner'], ['se', 'Bottom right corner']];
const arrows: Record<string, [number, number]> = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] };

/** A frame around the item, for a photo with other things in it. It moves like the one in the photos of a phone: by its corners, or by its middle. */
export function FrameWindow({ photo, onFrame, onClose }: { photo: Blob | string; onFrame(f: Frame): void; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), area = useRef<HTMLDivElement>(null);
  const held = useRef<{ grip: Grip; x: number; y: number; from: Frame } | null>(null);
  const [f, setF] = useState<Frame>({ left: 0.12, top: 0.12, width: 0.76, height: 0.76 });
  const [src] = useState(() => (typeof photo === 'string' ? photo : URL.createObjectURL(photo)));
  useEffect(() => () => { if (typeof photo !== 'string') URL.revokeObjectURL(src); }, []);
  useLayoutEffect(() => { box.current?.showModal(); }, []);
  const hold = (grip: Grip) => (e: PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    held.current = { grip, x: e.clientX, y: e.clientY, from: f };
  };
  const drag = (e: PointerEvent) => {
    const h = held.current, b = area.current?.getBoundingClientRect();
    if (h && b) setF(moveFrame(h.from, h.grip, (e.clientX - h.x) / b.width, (e.clientY - h.y) / b.height));
  };
  const free = () => { held.current = null; };
  const per = (n: number) => `${n * 100}%`;
  return (
    <dialog class="dk-move dk-scan" ref={box} onClose={onClose} aria-labelledby="dk-frame-title">
      <div>
        <header><h2 id="dk-frame-title">Frame the item</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">Pull the corners close around it, with a little space on every side. Everything outside is left out.</p>
        <div class="dk-frame" ref={area} onPointerMove={drag} onPointerUp={free} onPointerCancel={free}>
          <img src={src} alt="The whole photo" draggable={false} />
          <div><i onPointerDown={hold('all')} style={{ left: per(f.left), top: per(f.top), width: per(f.width), height: per(f.height) }} /></div>
          {corners.map(([grip, name]) => (
            <button key={grip} type="button" data-grip={grip} aria-label={name} onPointerDown={hold(grip)} style={{ left: per(f.left + (grip.endsWith('e') ? f.width : 0)), top: per(f.top + (grip.startsWith('s') ? f.height : 0)) }}
              onKeyDown={(e) => { const by = arrows[e.key]; if (by) { e.preventDefault(); setF((now) => moveFrame(now, grip, ...by)); } }} />
          ))}
        </div>
        <button class="btn lime" type="button" onClick={() => { onFrame(f); box.current?.close(); }}>Cut it out</button>
      </div>
    </dialog>
  );
}
