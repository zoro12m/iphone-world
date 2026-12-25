import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { curves } from '~/config/logo';

/** How far the cord goes down before it clicks, and how far it can go at all, in pixels. */
const CLICK = 20;
const END = 42;
/** Nobody has to find out how it works: after this long the light comes on by itself. */
const PATIENCE = 4000;

/** Lamp and cord are two pendulums. The numbers go to the styles, and the clock stops when everything hangs still. */
function pendulums(room: HTMLElement) {
  const STEP = 1 / 120;
  let lamp = 0, lampSpeed = 0, cord = 0, cordSpeed = 0, pull = 0, pullSpeed = 0;
  let hand: { cord: number; pull: number } | null = null;
  let frame = 0, last = 0, rest = 0;
  const step = () => {
    const force = -14 * Math.sin(lamp) - 1.4 * lampSpeed + (hand ? hand.cord * 5 : 0);
    lampSpeed += force * STEP;
    lamp += lampSpeed * STEP;
    if (hand) { cord = hand.cord; pull = hand.pull; cordSpeed = pullSpeed = 0; return; }
    cordSpeed += (-62 * cord - 2.1 * cordSpeed - 0.9 * force) * STEP;
    cord += cordSpeed * STEP;
    pullSpeed += (-520 * pull - 24 * pullSpeed) * STEP;
    pull += pullSpeed * STEP;
  };
  const draw = () => {
    room.style.setProperty('--lamp', `${lamp.toFixed(4)}rad`);
    room.style.setProperty('--cord', `${(cord - lamp).toFixed(4)}rad`);
    room.style.setProperty('--pull', `${pull.toFixed(1)}px`);
    room.style.setProperty('--shift', `${(-Math.sin(lamp) * 280).toFixed(1)}px`);
  };
  const tick = (now: number) => {
    // A tab that was away does not catch up on everything it missed.
    rest += Math.min((now - last) / 1000, 0.05);
    last = now;
    for (; rest >= STEP; rest -= STEP) step();
    const still = !hand && Math.abs(lamp) + Math.abs(lampSpeed) + Math.abs(cord) + Math.abs(cordSpeed) < 0.006 && Math.abs(pull) < 0.1;
    if (still) lamp = lampSpeed = cord = cordSpeed = pull = pullSpeed = 0;
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  return {
    hold(to: typeof hand) { hand = to; wake(); },
    push(speed: number) { lampSpeed = Math.max(-1.5, Math.min(1.5, lampSpeed + speed)); wake(); },
    tug() { pullSpeed += 520; wake(); },
    stop() { cancelAnimationFrame(frame); frame = 0; },
  };
}

/**
 * The room of the sign-in: dark, with the lamp of the workshop. Its cord switches the light, and the light shows the form.
 * The form also works in the dark. Whoever taps or types in it gets light, and so does whoever waits.
 * `lit`: starts with the light on. `refused`: counts the answers that said no, and the lamp shakes its head.
 */
export default function Room({ lit, refused, children }: { lit: boolean; refused: number; children: ComponentChildren }) {
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [light, setLight] = useState<'off' | 'on' | 'click'>(lit || calm ? 'on' : 'off');
  const room = useRef<HTMLDivElement>(null);
  const swing = useRef<ReturnType<typeof pendulums> | null>(null);
  const grip = useRef<{ x: number; y: number; done: boolean } | null>(null);
  const pulled = useRef(false);
  const patience = useRef(0);
  // From the first touch on, the light only does what somebody asks of it.
  const on = () => { clearTimeout(patience.current); setLight((now) => (now === 'off' ? 'click' : now)); };
  const flip = () => { clearTimeout(patience.current); setLight((now) => (now === 'off' ? 'click' : 'off')); };

  useEffect(() => {
    if (!calm) swing.current = pendulums(room.current!);
    if (light === 'off') patience.current = window.setTimeout(() => { swing.current?.tug(); on(); }, PATIENCE);
    return () => { clearTimeout(patience.current); swing.current?.stop(); };
  }, []);
  useEffect(() => { if (refused) swing.current?.push(refused % 2 ? 0.8 : -0.8); }, [refused]);

  const move = (e: PointerEvent) => {
    const from = grip.current;
    if (!from) return;
    const down = Math.max(0, e.clientY - from.y);
    // The further down, the harder it pulls back.
    const pull = END * (1 - Math.exp(-down / END));
    swing.current?.hold({ cord: Math.max(-0.7, Math.min(0.7, (from.x - e.clientX) / 90)), pull });
    if (!from.done && pull > CLICK) { from.done = pulled.current = true; flip(); }
  };
  const drop = () => { grip.current = null; swing.current?.hold(null); };

  return (
    <div class="dk-door" ref={room} data-light={light}>
      <svg class="dk-wall dk-lit" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {curves.map((c, i) => <path key={c.d} d={c.d} pathLength={1000} stroke-width={c.width} stroke-opacity={c.opacity} style={`--i:${i}`} />)}
      </svg>
      <div class="dk-lamp">
        <span class="dk-beam dk-lit" aria-hidden="true" />
        {/* The cursor stays in the form, so somebody can pull and type. */}
        <button class="dk-cord" type="button" aria-label="Lamp" aria-pressed={light === 'off' ? 'false' : 'true'} onMouseDown={(e) => e.preventDefault()}
          onPointerDown={(e) => { pulled.current = false; grip.current = { x: e.clientX, y: e.clientY, done: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}
          onClick={() => { if (pulled.current) { pulled.current = false; return; } swing.current?.tug(); swing.current?.push(0.25); flip(); }}><i /></button>
        <svg class="dk-shade" viewBox="0 0 200 96" aria-hidden="true">
          <defs>
            <linearGradient id="dk-metal" x1="0" x2="1"><stop offset="0" stop-color="#1b1c1a" /><stop offset="0.3" stop-color="#3b3e38" /><stop offset="0.55" stop-color="#262824" /><stop offset="1" stop-color="#141513" /></linearGradient>
          </defs>
          <ellipse class="dk-inside" cx="100" cy="85" rx="96" ry="8" />
          <ellipse class="dk-bulb dk-lit" cx="100" cy="85" rx="88" ry="6.500" />
          {/* Whoever brushes past the shade sets it swinging. */}
          <path fill="url(#dk-metal)" d="M4 85C8 42 48 17 88 15V4.500Q88 2 90.500 2H109.500Q112 2 112 4.500V15C152 17 192 42 196 85C172 77.500 136 75.500 100 75.500S28 77.500 4 85Z"
            onPointerMove={(e) => { if (e.pointerType === 'mouse') swing.current?.push(-e.movementX * 0.012); }} />
          <path class="dk-rim" d="M4 85C28 77.500 64 75.500 100 75.500S172 77.500 196 85" />
          <path class="dk-neck" d="M88 13.500H112" />
        </svg>
      </div>
      <p class="dk-hint" aria-hidden="true">Pull the cord</p>
      <div class="dk-card" onPointerDown={on} onKeyDown={on} onInput={on}><span class="dk-glow dk-lit" aria-hidden="true" />{children}</div>
    </div>
  );
}
