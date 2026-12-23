/**
 * The coloured panel on the sign-in card. It floods across as a wave, covers everything while the
 * form underneath is swapped, then drains away to the other side.
 */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export type Side = 'start' | 'end' | 'top';

export function wave(card: HTMLElement, path: SVGPathElement, first: Side) {
  let side = first;
  let frame = 0;
  /** Two edges in 0..1 of the card, each with a bow in pixels. */
  const draw = (a: number, b: number, bowA = 0, bowB = 0) => {
    const w = card.clientWidth, h = card.clientHeight;
    path.ownerSVGElement!.setAttribute('viewBox', `0 0 ${w} ${h}`);
    path.setAttribute('d', side === 'top'
      ? `M0 ${a * h}Q${w / 2} ${a * h + bowA} ${w} ${a * h}V${b * h}Q${w / 2} ${b * h + bowB} 0 ${b * h}Z`
      : `M${a * w} 0Q${a * w + bowA} ${h / 2} ${a * w} ${h}H${b * w}Q${b * w + bowB} ${h / 2} ${b * w} 0Z`);
  };
  const REST = 46;
  const topEdge = () => 188 / card.clientHeight;
  const rest = () => (side === 'top' ? draw(-0.1, topEdge(), 0, REST) : side === 'end' ? draw(0.52, 1.2, -REST) : draw(-0.2, 0.48, 0, REST));
  new ResizeObserver(() => !frame && rest()).observe(card);
  rest();

  return (to: Side, swap: () => void): Promise<void> =>
    new Promise((resolve) => {
      cancelAnimationFrame(frame);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        swap();
        side = to;
        frame = 0;
        requestAnimationFrame(rest);
        return resolve();
      }
      const from = side;
      const start = performance.now();
      const HALF = 380;
      let swapped = false;
      const tick = (now: number) => {
        const t = (now - start) / HALF;
        const p = ease(Math.min(1, t % 1 || (t >= 1 ? 1 : 0)));
        // The middle of the edge runs ahead while moving, which is what makes it look liquid.
        const swell = Math.sin(Math.PI * Math.min(1, t < 1 ? t : t - 1)) * 210;
        if (t < 1) {
          if (from === 'top') draw(-0.1, topEdge() + (1.1 - topEdge()) * p, 0, REST * (1 - p) + swell);
          else if (from === 'end') draw(0.52 - 0.62 * p, 1.2, -REST * (1 - p) - swell);
          else draw(-0.2, 0.48 + 0.62 * p, 0, REST * (1 - p) + swell);
        } else {
          if (!swapped) {
            swapped = true;
            side = to;
            draw(-0.2, 1.2);
            swap();
          } else {
            const q = ease(Math.min(1, t - 1));
            if (to === 'top') draw(-0.1, 1.1 - (1.1 - topEdge()) * q, 0, REST * q - swell);
            else if (to === 'end') draw(-0.1 + 0.62 * q, 1.2, -REST * q + swell);
            else draw(-0.2, 1.1 - 0.62 * q, 0, REST * q - swell);
          }
          if (t >= 2) {
            frame = 0;
            rest();
            return resolve();
          }
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
}
