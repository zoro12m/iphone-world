import { useEffect, useRef } from 'preact/hooks';
import './truck.css';

export type TruckPhase = 'ready' | 'loading' | 'leaving' | 'gone';

interface Props {
  phase: TruckPhase;
  label: string;
  price: string;
  disabled?: boolean;
  /** Shown on the slip the truck leaves behind. */
  number?: string;
  eta?: string;
  onGone(): void;
}

const Wheel = () => (
  <svg class="wheel" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.500" fill="#0e0f0f" /><circle cx="12" cy="12" r="6" fill="#d6dad8" /><path d="M12 6.500v11M6.500 12h11" stroke="#6b716e" stroke-width="2" /></svg>
);

/**
 * The order button. It squares off into a truck while the order is being placed, drives away only
 * once the server has confirmed it, and leaves the receipt behind. If the order fails it turns back
 * into a button.
 */
export default function Truck({ phase, label, price, disabled, number, eta, onGone }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== 'leaving' || !rig.current || !box.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onGone();
      return;
    }
    const distance = box.current.offsetWidth + 160;
    const timing: KeyframeAnimationOptions = { duration: 1150, easing: 'cubic-bezier(0.55, 0.03, 0.72, 0.3)', fill: 'forwards' };
    const drive = rig.current.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${distance}px)` }], timing);
    // Wheels turn by exactly the distance the truck covers.
    rig.current.querySelectorAll('.wheel').forEach((w) => w.animate([{ rotate: '0rad' }, { rotate: `${distance / 13}rad` }], timing));
    drive.onfinish = onGone;
    return () => drive.cancel();
  }, [phase]);

  return (
    <div class="truck" data-phase={phase} ref={box}>
      <div class="slip" aria-hidden={phase === 'ready' || phase === 'loading'}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>
        <span><strong>Ordered</strong>{eta && <small>{eta}</small>}</span>
        <span class="slip-no num">{number}</span>
      </div>
      {phase !== 'gone' && (
        <div class="rig" ref={rig}>
          <span class="speed" aria-hidden="true"><i /><i /><i /></span>
          <button class="cargo" type="submit" disabled={disabled || phase !== 'ready'} aria-busy={phase === 'loading'}>
            <span class="cargo-label">{label}</span>
            <span class="cargo-price num">{price}</span>
            <span class="livery" aria-hidden="true"><i />iPhone World</span>
          </button>
          <svg class="cab" viewBox="0 0 78 72" aria-hidden="true">
            <path d="M0 10h38c7 0 11 2 15 9l12 19c8 2 11 5 11 13v17H0Z" fill="var(--lime)" />
            <path d="M14 18h23c4 0 6 1 8 4l9 16H14Z" fill="#1c1c1c" /><path d="M19 38 31 18h7L26 38Z" fill="#fff" opacity=".16" />
            <path d="M8 46h12" stroke="#232c06" stroke-width="3" stroke-linecap="round" /><rect x="68" y="46" width="8" height="9" rx="3" class="lamp" /><rect x="0" y="62" width="76" height="6" rx="2" fill="#4a5a12" />
          </svg>
          <span class="beam" aria-hidden="true" />
          <span class="wheels" aria-hidden="true"><Wheel /><Wheel /><Wheel /></span>
        </div>
      )}
      <p class="sr" role="status">{phase === 'loading' ? 'Placing your order' : phase === 'gone' ? `Order placed. Your reference is ${number}.` : ''}</p>
    </div>
  );
}
