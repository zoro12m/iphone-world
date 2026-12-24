/**
 * The top of the shop page: phones hanging on a cable, between a question and its answer. Every few seconds they
 * swing over the question. The cable wipes it away, and the way back reveals the next one.
 * The phones can also be grabbed and thrown.
 */
export function pendulum(hero: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => hero.querySelector<T>(sel)!;
  const ask = $('[data-ask]');
  const questions = [...hero.querySelectorAll<HTMLElement>('[data-question]')];
  const hang = $('[data-hang]');
  const swing = $('[data-swing]');
  const phone = $('[data-phone]');
  const toggle = $<HTMLButtonElement>('[data-toggle]');

  const SPEED = 2; // how fast the clock of the swing runs: at 1 it is a heavy phone, at 2 everything takes half the time
  const K = (2 * Math.PI / 2.9) ** 2; // one full swing would take 2.9 seconds at speed 1
  const DRAG = 1.62 * Math.sqrt(K);
  const REACH = (29 * Math.PI) / 180;
  const REST = 3.8; // seconds to read a question, at speed 1

  let px = 0, py = 0, askX = 0, askY = 0, askH = 0; // where the cable is fixed, and where the question stands
  let theta = 0, omega = 0; // the cable, to the right is positive
  let phi = 0, phiV = 0; // the phones, slightly behind the cable
  let current = 0, rest = 2.4;
  let holding = false, paused = false, visible = true;
  let last = 0, frame = 0;

  function measure() {
    const box = hero.getBoundingClientRect(), a = ask.getBoundingClientRect(), slot = hang.getBoundingClientRect();
    const words = questions.map((q) => q.getBoundingClientRect());
    const left = Math.min(...words.map((r) => r.left)) - box.left, top = Math.min(...words.map((r) => r.top)) - box.top;
    px = slot.left - box.left + slot.width / 2;
    askX = a.left - box.left; askY = a.top - box.top; askH = a.height;
    // Fixed high enough that a natural swing carries the cable past the first letter.
    py = top - (px - left + 14) / Math.tan(REACH);
    swing.style.transformOrigin = `50% ${py - (slot.top - box.top)}px`;
  }

  const show = (i: number) => {
    current = i;
    questions.forEach((q, n) => (q.dataset.on = String(n === i)));
  };

  function paint() {
    const x = (y: number) => (px + Math.tan(theta) * (y - py) - askX).toFixed(1);
    ask.style.clipPath = theta < -0.02 ? `polygon(-60px -60px, ${x(askY - 60)}px -60px, ${x(askY + askH + 60)}px ${askH + 60}px, -60px ${askH + 60}px)` : 'none';
    swing.style.transform = `rotate(${(-theta).toFixed(5)}rad)`;
    phone.style.transform = `rotate(${(-phi).toFixed(5)}rad)`;
  }

  const still = () => !holding && theta === 0 && omega === 0 && Math.abs(phi) < 0.0005;

  function step(dt: number) {
    const before = omega;
    if (!holding && !(theta === 0 && omega === 0)) {
      // Free on the way out. The way back is slowed so the phones settle in the middle and never cover the answer.
      const drag = theta > 0 || omega > 0 ? DRAG : 0.05;
      omega += (-K * Math.sin(theta) - drag * omega) * dt;
      theta += omega * dt;
      // The question changes at the far left, while nobody can see it.
      if (before < 0 && omega >= 0 && theta < -REACH * 0.93) show((current + 1) % questions.length);
      if (Math.abs(theta) < 0.0015 && Math.abs(omega) < 0.004) {
        theta = omega = 0;
        rest = REST;
      }
    }
    phiV += (-70 * phi - 8 * phiV - ((omega - before) / dt) * 0.42) * dt;
    phi = Math.max(-0.2, Math.min(0.2, phi + phiV * dt));
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016) * SPEED;
    last = now;
    if (still()) {
      if (paused) return cancelAnimationFrame(frame);
      rest -= dt;
      if (rest > 0) return;
      omega = -Math.sqrt(2 * K * (1 - Math.cos(REACH * 1.03))); // the push it needs to reach the far left
    }
    for (let i = 0; i < 3; i++) step(dt / 3);
    paint();
  }

  const run = () => {
    cancelAnimationFrame(frame);
    // Pausing lets a swing finish, so the words are never left half wiped.
    if (visible && !document.hidden && (!paused || !still())) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  // ---- grab and throw
  let grab = 0;
  let trail: { t: number; a: number }[] = [];
  const angleAt = (e: PointerEvent) => {
    const box = hero.getBoundingClientRect();
    return Math.atan2(e.clientX - box.left - px, e.clientY - box.top - py);
  };
  phone.addEventListener('pointerdown', (e) => {
    if (holding || e.button !== 0) return;
    holding = true;
    omega = 0;
    grab = angleAt(e) - theta;
    trail = [];
    phone.setPointerCapture(e.pointerId);
    phone.dataset.held = 'true';
    run();
  });
  phone.addEventListener('pointermove', (e) => {
    if (!holding) return;
    const raw = angleAt(e) - grab;
    const limit = raw < 0 ? REACH : REACH * 0.3;
    // Past the edge the cable resists instead of stopping dead.
    const over = Math.abs(raw) - limit;
    const next = over > 0 ? Math.sign(raw) * (limit + over * 0.2) : raw;
    phiV += (theta - next) * 2.2;
    theta = next;
    trail.push({ t: e.timeStamp, a: theta });
    trail = trail.filter((p) => e.timeStamp - p.t < 90);
  });
  const release = () => {
    if (!holding) return;
    holding = false;
    delete phone.dataset.held;
    const first = trail[0], end = trail.at(-1);
    const speed = first && end && end.t > first.t ? ((end.a - first.a) / (end.t - first.t)) * 1000 / SPEED : 0;
    omega = Math.max(-1.6, Math.min(1.6, speed)) || 0.001;
    run();
  };
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) phone.addEventListener(end, release);

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    run();
  });

  measure();
  hero.dataset.ready = 'true';
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(hero);
  document.addEventListener('visibilitychange', run);
  new ResizeObserver(measure).observe(hero);
  document.fonts?.ready.then(measure);
}
