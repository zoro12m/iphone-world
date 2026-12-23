interface Line {
  y: number;
  half: number;
}

/**
 * The hero: a phone hanging on its cable. The line of the cable divides the screen into
 * the question (right) and the answer (left), so the swing itself wipes between them.
 */
export function pendulum(hero: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => hero.querySelector<T>(sel)!;
  const answer = $('[data-answer]');
  const answerText = $('[data-answer] .big');
  const questions = [...hero.querySelectorAll<HTMLElement>('[data-question]')];
  const scenes = [...hero.querySelectorAll<HTMLElement>('[data-scene]')];
  const rope = $('[data-rope]');
  const cable = $('[data-cable]');
  const phone = $('[data-phone]');
  const toggle = $<HTMLButtonElement>('[data-toggle]');

  const PERIOD = 4.3; // seconds for one full swing
  const K = (2 * Math.PI / PERIOD) ** 2;
  const STEEPEST = (35 * Math.PI) / 180;

  let w = 0, h = 0, px = 0, py = 0, reach = 0.5;
  let theta = -0.5, omega = 0; // the cable
  let phi = 0, phiV = 0; // the phone, swinging slightly behind the cable
  let current = 0;
  let holding = false, paused = false, visible = true;
  let last = 0, frame = 0, wait = 1.1;
  let shapes: Line[][] = [];
  let answerShape: Line[] = [];

  /** Where each line of a headline sits, and how far it reaches from the centre. */
  const shape = (el: HTMLElement, top: number): Line[] =>
    [...el.querySelectorAll('.part')].map((part) => {
      const r = part.getBoundingClientRect();
      return { y: r.top - top + r.height * 0.1, half: Math.max(Math.abs(r.left - w / 2), Math.abs(r.right - w / 2)) + 24 };
    });

  function measure() {
    const box = hero.getBoundingClientRect();
    w = box.width;
    h = box.height;
    px = w / 2;
    shapes = questions.map((q) => shape(q, box.top));
    answerShape = shape(answerText, box.top);
    const textTop = Math.min(...[...shapes, answerShape].flat().map((l) => l.y));
    const top = Math.max(20, h * 0.05);
    const size = Math.min(460, textTop - top - Math.max(4, h * 0.012));
    // Hang the cable high enough that a natural angle still clears every line of text.
    py = Math.min(-80, ...[...shapes, answerShape].flat().map((l) => l.y - l.half / Math.tan(STEEPEST)));
    phone.style.setProperty('--h', `${size}px`);
    rope.style.setProperty('--len', `${top - py}px`);
    cable.style.height = `${top - py + size * 0.3}px`;
    reach = aim();
  }

  const aim = () => Math.max(...[...answerShape, ...shapes[current]].map((l) => Math.atan(l.half / (l.y - py))));

  function show(i: number) {
    current = i;
    questions.forEach((q, n) => (q.dataset.on = String(n === i)));
    scenes.forEach((s, n) => (s.dataset.on = String(n === i)));
    reach = aim();
  }

  function paint() {
    const slope = Math.tan(theta);
    const top = px + slope * -py;
    const bottom = px + slope * (h - py);
    answer.style.clipPath = `polygon(0 0, ${top.toFixed(1)}px 0, ${bottom.toFixed(1)}px 100%, 0 100%)`;
    rope.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${(-theta).toFixed(5)}rad)`;
    phone.style.transform = `rotate(${(-phi).toFixed(5)}rad)`;
    const solved = Math.min(1, Math.max(0, (theta / (reach * 0.72) + 1) / 2));
    phone.style.setProperty('--solved', `${(solved * 100).toFixed(1)}%`);
  }

  function step(dt: number) {
    const before = omega;
    if (!holding) {
      const pull = -K * Math.sin(theta);
      // Give back what friction takes, so the swing settles on exactly the width of the words.
      const energy = 0.5 * omega * omega + K * (1 - Math.cos(theta));
      const wanted = K * (1 - Math.cos(reach));
      omega += (pull + omega * Math.max(-1.4, Math.min(1.4, ((wanted - energy) / wanted) * 1.6))) * dt;
      theta += omega * dt;
      if (Math.abs(omega) < 0.002 && Math.abs(theta) < 0.01) omega = 0.05;
      // The question changes only at the far right, while the answer hides it.
      if (before > 0 && omega <= 0 && theta > reach * 0.93) show((current + 1) % questions.length);
    }
    const lag = -60 * phi - 7 * phiV - (omega - before) / dt * 0.5;
    phiV += lag * dt;
    phi += phiV * dt;
    phi = Math.max(-0.22, Math.min(0.22, phi));
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    if (wait > 0 && !holding) {
      wait -= dt;
      return;
    }
    for (let i = 0; i < 2; i++) step(dt / 2);
    paint();
  }

  const run = () => {
    cancelAnimationFrame(frame);
    const go = visible && !document.hidden && (!paused || holding);
    if (go) {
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
    wait = 0;
    omega = 0;
    grab = angleAt(e) - theta;
    trail = [];
    phone.setPointerCapture(e.pointerId);
    phone.dataset.held = 'true';
    run();
  });
  phone.addEventListener('pointermove', (e) => {
    if (!holding) return;
    const limit = reach * 1.12;
    const raw = angleAt(e) - grab;
    // Past the edge the cable resists instead of stopping dead.
    const over = Math.abs(raw) - limit;
    const next = over > 0 ? Math.sign(raw) * (limit + over * 0.25) : raw;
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
    const speed = first && end && end.t > first.t ? ((end.a - first.a) / (end.t - first.t)) * 1000 : 0;
    omega = Math.max(-2.4, Math.min(2.4, speed));
    run();
  };
  phone.addEventListener('pointerup', release);
  phone.addEventListener('pointercancel', release);
  phone.addEventListener('lostpointercapture', release);

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    run();
  });

  measure();
  theta = -reach;
  show(0);
  paint();
  hero.dataset.ready = 'true';

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(hero);
  document.addEventListener('visibilitychange', run);
  let width = 0;
  new ResizeObserver(() => {
    // On phones the height changes while the address bar slides away. Only a real resize matters.
    if (Math.abs(hero.clientWidth - width) < 1 && width) return;
    width = hero.clientWidth;
    measure();
    paint();
  }).observe(hero);
  document.fonts?.ready.then(() => {
    measure();
    paint();
  });
}
