/**
 * The planets of the first screen can break. Each tap opens cracks where it lands, the third one bursts the planet into the pieces between those cracks,
 * and out of the dust it comes back. The owner asked for it on 31 December 2026.
 *
 * The pieces are cut out of the drawing on the page (`src/components/Planets.astro`), so there is one drawing and no second one. A canvas exists only while
 * something is broken. With less motion there are cracks, and the planet fades out and in: nothing shakes and nothing flies.
 */
import { isStill } from './still';
import { away, chance, massOf, shatter, type Broken, type Point } from '~/lib/shatter';

const TAPS = 3, HEALS = 12_000, FULL = Math.PI * 2;
/** What happens on the third tap, in seconds. */
const CHARGE = 0.17, DUST = 1.0, SPARK = 1.52, WHOLE = 2.3, END = 2.62;
/** Seen from the side, the rings are as flat as this. */
const FLAT = 0.27, RINGS = 118 / 62;

const looks = {
  dark: { hot: ['#fbffe6', '#d9f07a', '#a7ca28'], core: ['#f7ffd2', '#cbea55', '#6f8b12'], edge: '#0b0c0a', side: '#2a2d24', rock: '#3a3e33', dust: ['#34372f', '#141512', '#6a6e60', '#a7ca28'] },
  light: { hot: ['#ffffff', '#f3ffb8', '#56700a'], core: ['#ffffff', '#efffa6', '#3d5206'], edge: '#33450a', side: '#54700d', rock: '#6d8a16', dust: ['#b9dc3c', '#83a01a', '#4f6a08', '#d8f07c'] },
};

interface Piece {
  /** The outline in px, turned so that the piece spins around the upright line. */
  own: Point[];
  face: HTMLCanvasElement; box: number; at: Point; size: number; out: Point; reach: number; axis: number; spin: number; turn: number; near: number; lasts: number; shake: number;
}
interface Bit { from: Point; to: Point; size: number; color: string; born: number; lasts: number; drag: number; line?: boolean }
interface World {
  host: HTMLElement; light: boolean; ring: boolean; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  /** Radius of the planet and half of the canvas, in px of the page. */
  r: number; half: number; dpr: number; tilt: number;
  random: () => number; broken: Broken; hits: { at: Point; when: number; hairs: Point[][] }[]; bits: Bit[];
  face?: HTMLCanvasElement; rings?: [back: HTMLCanvasElement, front: HTMLCanvasElement]; drawn: Promise<void>;
  pieces: Piece[]; arcs: Piece[]; moon?: { at: Point; behind: boolean }; burst: number; frame: number; heal: number; swing?: Animation;
}
const worlds = new Map<HTMLElement, World>();
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => lessMotion.matches || isStill();

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const out = (x: number, power = 3) => 1 - (1 - clamp(x)) ** power;
const between = (a: number, b: number, k: number) => a + (b - a) * k;
/** Over the end and back, a little less each time. */
const spring = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-8.2 * x) * Math.cos(10.5 * x));
const alpha = (hex: string, a: number) => `${hex}${Math.round(clamp(a) * 255).toString(16).padStart(2, '0')}`;
/** One colour on its way to another. */
const mix = (a: string, b: string, k: number) => `rgb(${[1, 3, 5].map((i) => Math.round(between(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k)))).join(' ')})`;
const pick = <T>(list: readonly T[], random: () => number) => list[Math.floor(random() * list.length)];

/* The drawing of the page, as a picture that can be cut into pieces. */

const blank = (size: number) => { const c = document.createElement('canvas'); c.width = c.height = Math.max(2, Math.ceil(size)); return c; };
function picture(svg: SVGSVGElement, width: number, height: number): Promise<HTMLImageElement> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  copy.insertBefore(document.getElementById('ball-shape')!.closest('defs')!.cloneNode(true), copy.firstChild);
  return new Promise((ready, failed) => {
    const img = new Image();
    img.onload = () => ready(img);
    img.onerror = failed;
    img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  });
}
/** Larger than it is shown: some pieces fly towards whoever looks. */
const SHARP = 1.4;
async function photograph(w: World) {
  const q = w.dpr * SHARP, svg = (name: string) => w.host.querySelector<SVGSVGElement>(name)!;
  const sheet = async (list: { of: SVGSVGElement; x: number; y: number; wide: number; high: number; turn: number }[], size: number) => {
    const c = blank(size * q), ctx = c.getContext('2d')!;
    ctx.translate(c.width / 2, c.height / 2);
    for (const { of, x, y, wide, high, turn } of list) {
      const img = await picture(of, wide * q, high * q);
      ctx.save(); ctx.rotate(turn); ctx.drawImage(img, x * q, y * q, wide * q, high * q); ctx.restore();
    }
    return c;
  };
  if (!w.ring) { w.face = await sheet([{ of: svg('svg'), x: -w.r, y: -w.r, wide: 2 * w.r, high: 2 * w.r, turn: 0 }], 2 * w.r); return; }
  const wide = (w.r * 240) / 62, apple = svg('.apple'), box = getComputedStyle(apple), put = new DOMMatrix(box.transform), whole = (of: SVGSVGElement) => ({ of, x: -wide / 2, y: -wide / 2, wide, high: wide, turn: w.tilt });
  const [face, back, front] = await Promise.all([
    sheet([whole(svg('.ball')), { of: apple, x: put.m41, y: put.m42, wide: parseFloat(box.width), high: parseFloat(box.height), turn: 0 }], 2 * w.r),
    sheet([whole(svg('.back'))], wide), sheet([whole(svg('.front'))], wide),
  ]);
  w.face = face; w.rings = [back, front];
}

/* Pieces */

const trace = (points: Point[], k: number) => { const p = new Path2D(); points.forEach(([x, y], i) => (i ? p.lineTo(x * k, y * k) : p.moveTo(x * k, y * k))); p.closePath(); return p; };

/** Cuts one piece out. Light falls on it from the upper left, so its edges are light there and dark on the other side. */
function piece(w: World, from: HTMLCanvasElement, outline: Point[], over: Partial<Piece>): Piece {
  const q = w.dpr * SHARP, { middle, area } = massOf(outline), own = outline.map(([x, y]): Point => [x - middle[0], y - middle[1]]), k = w.r;
  const box = Math.max(...own.map((p) => Math.hypot(...p))) * k + 1, face = blank(2 * box * q), ctx = face.getContext('2d')!;
  ctx.translate(face.width / 2, face.height / 2);
  ctx.clip(trace(own, k * q));
  ctx.drawImage(from, -middle[0] * k * q - from.width / 2, -middle[1] * k * q - from.height / 2);
  ctx.lineWidth = Math.max(1, k * 0.035) * q;
  own.forEach((a, i) => {
    const b = own[(i + 1) % own.length], long = away(a, b) || 1, lit = ((b[1] - a[1]) - (b[0] - a[0])) / long / Math.SQRT2;
    // The outline runs the way of the clock, so this is how much the side looks at the light.
    ctx.strokeStyle = lit < 0 ? `rgb(255 255 255 / ${-lit * (w.light ? 0.5 : 0.28)})` : `rgb(0 0 0 / ${lit * (w.light ? 0.3 : 0.5)})`;
    ctx.beginPath(); ctx.moveTo(a[0] * k * q, a[1] * k * q); ctx.lineTo(b[0] * k * q, b[1] * k * q); ctx.stroke();
  });
  const r = w.random, axis = r() * FULL, cos = Math.cos(-axis), sin = Math.sin(-axis);
  return { own: own.map(([x, y]) => [(x * cos - y * sin) * k, (x * sin + y * cos) * k]), face, box, at: middle, size: Math.sqrt(area), out: [0, 0], reach: 2, axis, spin: between(1.8, 5.2, r()) * (r() < 0.5 ? -1 : 1), turn: between(-2.2, 2.2, r()), near: between(-0.5, 1, r()), lasts: between(0.86, 1.22, r()), shake: r() * FULL, ...over };
}

function cutUp(w: World) {
  const r = w.random, last = w.hits.at(-1)?.at ?? [0, 0];
  // A large planet throws its pieces less far for its size, so they stay near it on every screen.
  const far = w.r > 55 ? 0.72 : w.ring ? 0.9 : 1.15;
  w.pieces = w.broken.shards.filter((s) => massOf(s).area > 0.003).map((s) => {
    const { middle: m, area } = massOf(s), x = m[0] - last[0] * 0.45, y = m[1] - last[1] * 0.45, long = Math.hypot(x, y) || 1, side = (r() - 0.5) * 0.7;
    return piece(w, w.face!, s, { out: [x / long - (y / long) * side, y / long + (x / long) * side], reach: far * between(1.7, 3.1, r()) * between(1.25, 0.85, clamp(area * 3)) });
  }).sort((a, b) => a.near - b.near);
  if (!w.rings) return;
  // The rings break into arcs. None of them lies on both sides of the planet.
  w.arcs = w.rings.flatMap((sheet, front) => {
    const n = 6, ends = Array.from({ length: n + 1 }, (_, i) => (i % n ? (i + (r() - 0.5) * 0.6) / n : i / n) * Math.PI + (front ? 0 : Math.PI));
    return ends.slice(1).map((to, i) => {
      const angle = (ends[i] + to) / 2, dir = ringPoint(w, angle, 1);
      const p = piece(w, sheet, wedge(w, ends[i], to), { out: dir, reach: far * between(0.9, 1.9, r()), spin: between(-2.4, 2.4, r()), turn: between(-1.3, 1.3, r()), near: front ? 0.5 : -0.5, lasts: between(0.8, 1.05, r()) });
      return p;
    });
  });
}
/** A place on the rings, in radii of the planet. */
function ringPoint(w: World, angle: number, far: number): Point {
  const x = Math.cos(angle) * far, y = Math.sin(angle) * far * FLAT;
  return [x * Math.cos(w.tilt) - y * Math.sin(w.tilt), x * Math.sin(w.tilt) + y * Math.cos(w.tilt)];
}
/** The part of the rings between two angles. */
const wedge = (w: World, from: number, to: number): Point[] => {
  const steps = Array.from({ length: 9 }, (_, i) => between(from, to, i / 8)), inner = (78 / 118) * RINGS;
  return [...steps.map((a) => ringPoint(w, a, RINGS * 1.02)), ...steps.reverse().map((a) => ringPoint(w, a, inner))];
};

/* What flies: chips, dust and sparks. Where a bit is depends only on the time, so a slow phone shows fewer pictures and the same way. */

function scatter(w: World, n: number, make: (i: number) => Bit) { for (let i = 0; i < n; i++) w.bits.push(make(i)); }
function chips(w: World, at: Point, when: number, n: number) {
  const r = w.random, look = looks[w.light ? 'light' : 'dark'], back = Math.atan2(at[1], at[0] || 0.01), near = Math.hypot(...at) < 0.25;
  scatter(w, n, (i) => {
    const angle = near ? r() * FULL : back + (r() - 0.5) * 2.4, far = between(0.5, 1.5, r()) * (w.r > 55 ? 0.6 : 1);
    return { from: at, to: [at[0] + Math.cos(angle) * far, at[1] + Math.sin(angle) * far + 0.25], size: between(0.025, 0.075, r()), color: i % 3 ? pick(look.dust, r) : look.hot[1], born: when, lasts: between(0.32, 0.62, r()), drag: 5 };
  });
}
function explode(w: World, when: number) {
  const r = w.random, look = looks[w.light ? 'light' : 'dark'], k = w.r > 55 ? 0.72 : 1;
  const ray = (far: number): { from: Point; to: Point } => { const a = r() * FULL, s = 0.5 + r() * 0.45; return { from: [Math.cos(a) * s, Math.sin(a) * s], to: [Math.cos(a) * far * k, Math.sin(a) * far * k] }; };
  scatter(w, 26, () => ({ ...ray(between(2.2, 4.4, r())), size: between(0.018, 0.045, r()), color: pick(['#a7ca28', '#c4e04a', '#83a01a', '#141512'], r), born: when, lasts: between(0.3, 0.7, r()), drag: 4.5, line: true }));
  scatter(w, 46, () => { const b = ray(between(1.2, 3.4, r())); return { ...b, to: [b.to[0], b.to[1] + 0.3], size: between(0.02, 0.07, r()), color: pick(look.dust, r), born: when, lasts: between(0.6, 1.15, r()), drag: 3 }; });
}

/* Drawing. One unit is one px of the page, and 0, 0 is the middle of the planet. */

function circle(ctx: CanvasRenderingContext2D, r: number, fill: string | CanvasGradient) { ctx.beginPath(); ctx.arc(0, 0, Math.max(0, r), 0, FULL); ctx.fillStyle = fill; ctx.fill(); }
function glow(ctx: CanvasRenderingContext2D, r: number, stops: [at: number, color: string][]) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  circle(ctx, r, g);
}

/** How far the first cracks run, in each direction another bit. */
const reachOf = (w: World, angle: number) => { const turns = ((angle / FULL + 1) % 1) * 6, i = Math.floor(turns), at = (n: number) => 0.62 + 0.62 * chance(w.broken.cracks.length * 31 + (n % 6) * 17)(); return between(at(i), at(i + 1), turns - i); };

function drawCracks(w: World, now: number) {
  const { ctx, r } = w, look = looks[w.light ? 'light' : 'dark'], [first] = w.hits, grown = calm() ? 1 : out((now - first.when) / 0.26, 2.4), later = w.hits[1];
  const open = later ? (calm() ? 1 : out((now - later.when) / 0.22)) : 0, hot = 1 - clamp((now - (later ?? first).when) / 0.7);
  const shown: { points: Point[]; wide: number }[] = [], reach = 1.24;
  for (const crack of w.broken.cracks) {
    const [x, y] = crack[Math.floor(crack.length / 2)], far = between(reachOf(w, Math.atan2(y - first.at[1], x - first.at[0])) * grown, 2.2, open), points: Point[] = [];
    for (let i = 0; i < crack.length; i++) {
      const d = away(crack[i], first.at);
      if (d <= far) { points.push(crack[i]); continue; }
      const before = crack[i - 1], from = before && away(before, first.at);
      if (points.length && from < d) { const k = (far - from) / (d - from); points.push([between(before[0], crack[i][0], k), between(before[1], crack[i][1], k)]); }
      break;
    }
    if (points.length > 1) shown.push({ points, wide: between(1, 0.35, clamp(away(points[0], first.at) / 1.3)) });
  }
  for (const h of w.hits.slice(0, 2)) for (const hair of h.hairs) { const k = calm() ? 1 : out((now - h.when) / 0.2); shown.push({ points: hair.map((p): Point => [between(h.at[0], p[0], k), between(h.at[1], p[1], k)]), wide: 0.42 }); }
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, FULL); ctx.clip();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const thick = Math.max(1, r * 0.034) * (1 + open * 0.35);
  /** Wide where it was hit and thin at the end, like a crack in stone. */
  const stroke = (style: string, much: number) => {
    ctx.strokeStyle = style;
    for (const { points, wide } of shown) for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], left = 1 - away(b, first.at) / (reach + 0.12);
      ctx.lineWidth = thick * wide * much * between(0.4, 1.25, clamp(open + left));
      ctx.beginPath(); ctx.moveTo(a[0] * r, a[1] * r); ctx.lineTo(b[0] * r, b[1] * r); ctx.stroke();
    }
  };
  // The shadow of the edge, its light side, and the glow from inside.
  stroke(look.edge, 1.95);
  ctx.save(); ctx.translate(thick * 0.55, thick * 0.55); stroke(`rgb(255 255 255 / ${w.light ? 0.45 : 0.26})`, 0.6); ctx.restore();
  stroke(mix(look.hot[1], look.hot[0], hot * 1.6), between(0.7, 1.15, hot));
  ctx.restore();
  if (hot > 0 && !calm()) { ctx.save(); ctx.translate((later ?? first).at[0] * r, (later ?? first).at[1] * r); glow(ctx, r * 0.75 * (0.5 + hot), [[0, alpha('#ffffff', hot * 0.85)], [0.35, alpha('#d9f07a', hot * 0.5)], [1, alpha('#a7ca28', 0)]]); ctx.restore(); }
}

/** The pieces still lie where they belong, a little apart, and what is inside shines through. */
function drawOpen(w: World, now: number, wide: number, shake: number) {
  const { ctx, r } = w, look = looks[w.light ? 'light' : 'dark'];
  glow(ctx, r * 0.995, [[0, look.core[0]], [0.5, look.core[1]], [1, look.core[2]]]);
  for (const p of w.pieces) {
    const long = Math.hypot(...p.at) || 1, tremble = shake * r * 0.035;
    ctx.save();
    ctx.translate(p.at[0] * r + (p.at[0] / long) * wide * r + Math.sin(now * 74 + p.shake) * tremble, p.at[1] * r + (p.at[1] / long) * wide * r + Math.cos(now * 83 + p.shake) * tremble);
    ctx.rotate(Math.sin(p.shake) * wide * 0.9);
    ctx.scale(0.985 - wide * 0.4, 0.985 - wide * 0.4);
    ctx.drawImage(p.face, -p.box, -p.box, 2 * p.box, 2 * p.box);
    ctx.restore();
  }
}

function drawPiece(w: World, p: Piece, t: number, flat = false) {
  const age = t / p.lasts;
  if (age >= 1) return;
  const { ctx, r } = w, look = looks[w.light ? 'light' : 'dark'], gone = 1 - Math.exp(-3.3 * t), turn = p.spin * (1 - Math.exp(-1.9 * t)) / 1.9;
  const near = 1 / (1 - Math.min(0.42, p.near * gone * 0.42)), size = near * between(1, 0.62, clamp((age - 0.35) / 0.65)), face = Math.cos(turn), side = Math.sin(turn);
  ctx.save();
  ctx.globalAlpha = 1 - clamp((age - 0.62) / 0.38) ** 1.6;
  ctx.translate((p.at[0] + p.out[0] * p.reach * gone) * r, (p.at[1] + p.out[1] * p.reach * gone + 0.85 * t * t) * r);
  ctx.rotate(p.turn * gone);
  if (flat) { ctx.scale(size, size); ctx.drawImage(p.face, -p.box, -p.box, 2 * p.box, 2 * p.box); ctx.restore(); return; }
  // It turns in the air around a line of its own. What shows of its thickness is the way its outline takes from the back to the front.
  ctx.rotate(p.axis);
  ctx.scale(size, size);
  const deep = Math.min(0.2, p.size * 0.42) * r, thin = Math.abs(face) < 0.05 ? 0.05 * Math.sign(face || 1) : face, step = (side * deep) / 2, cold = t / 0.42;
  ctx.fillStyle = mix(look.hot[1], look.side, cold);
  ctx.beginPath();
  p.own.forEach(([x, y], i) => {
    const [u, v] = p.own[(i + 1) % p.own.length], a = x * thin, b = u * thin, turned = (v - y) * step < 0;
    // All of them the same way round, or two that overlap would leave a hole.
    if (turned) { ctx.moveTo(a - step, y); ctx.lineTo(b - step, v); ctx.lineTo(b + step, v); ctx.lineTo(a + step, y); }
    else { ctx.moveTo(a - step, y); ctx.lineTo(a + step, y); ctx.lineTo(b + step, v); ctx.lineTo(b - step, v); }
    ctx.closePath();
  });
  ctx.fill();
  ctx.translate(face > 0 ? step : -step, 0);
  ctx.scale(thin, 1);
  if (face > 0) { ctx.rotate(-p.axis); ctx.drawImage(p.face, -p.box, -p.box, 2 * p.box, 2 * p.box); }
  else { ctx.beginPath(); for (const [x, y] of p.own) ctx.lineTo(x, y); ctx.closePath(); ctx.fillStyle = mix(look.hot[1], look.rock, cold * 0.8); ctx.fill(); }
  ctx.restore();
}

function drawBits(w: World, now: number) {
  const { ctx, r } = w;
  for (const b of w.bits) {
    const t = now - b.born;
    if (t < 0 || t >= b.lasts) continue;
    const at = (s: number): Point => { const k = 1 - Math.exp(-b.drag * Math.max(0, s)); return [between(b.from[0], b.to[0], k) * r, between(b.from[1], b.to[1], k) * r]; };
    const [x, y] = at(t), left = 1 - t / b.lasts;
    ctx.globalAlpha = Math.min(1, left * 1.8);
    if (b.line) { const [a, c] = at(t - 0.045); ctx.strokeStyle = b.color; ctx.lineWidth = Math.max(0.8, b.size * r * left * 1.6); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a, c); ctx.lineTo(x, y); ctx.stroke(); }
    else { const s = Math.max(0.6, b.size * r) * (0.55 + left * 0.45), a = b.born + b.size * 90 + t * 6; ctx.fillStyle = b.color; ctx.beginPath(); for (let i = 0; i < 4; i++) ctx.lineTo(x + Math.cos(a + i * 1.7) * s, y + Math.sin(a + i * 1.7) * s * 0.8); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

/** The dust that is left circles the empty place, closer and closer, and lights up. */
function drawReturn(w: World, t: number) {
  const { ctx, r } = w, look = looks[w.light ? 'light' : 'dark'], some = chance(91), tilt = w.ring ? w.tilt : -0.32;
  const grow = clamp((t - DUST) / (SPARK - DUST)), fade = 1 - clamp((t - SPARK) / 0.3);
  if (grow > 0 && fade > 0) glow(ctx, r * between(0.2, 1.25, grow ** 2), [[0, alpha('#ffffff', 0.95 * grow * fade)], [0.3, alpha('#d9f07a', 0.8 * grow * fade)], [0.62, alpha('#a7ca28', 0.32 * grow * fade)], [1, alpha('#a7ca28', 0)]]);
  for (let i = 0; i < 54; i++) {
    const late = some() * 0.3, from = between(1.5, 3.1, some()) * (w.r > 55 ? 0.8 : 1), start = some() * FULL, speed = between(3.2, 6, some()), size = between(0.022, 0.06, some()), color = pick(i % 3 ? ['#a7ca28', '#83a01a', '#c4e04a'] : look.dust, some);
    const k = clamp((t - DUST + 0.12 - late) / (SPARK - DUST + 0.1 - late * 0.4));
    if (k <= 0 || k >= 1) continue;
    const way = (x: number): Point => { const far = from * (1 - x ** 2.2) * r, a = start + speed * x ** 1.5, px = Math.cos(a) * far, py = Math.sin(a) * far * 0.42; return [px * Math.cos(tilt) - py * Math.sin(tilt), px * Math.sin(tilt) + py * Math.cos(tilt)]; };
    const [x, y] = way(k), [a, b] = way(Math.max(0, k - 0.05));
    ctx.globalAlpha = Math.min(1, k * 4) * 0.95;
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.8, size * r * between(1.5, 0.8, k)); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const k = (t - SPARK) / (WHOLE - SPARK);
  if (k <= 0) return;
  // The rings run around it once, half of the way behind it.
  const run = w.ring ? out((t - SPARK - 0.12) / 0.62, 2.6) * FULL : 0, wide = (w.r * 240) / 62, head = Math.PI * 0.95 + run;
  const ring = (front: 0 | 1) => {
    if (!w.rings || run <= 0) return;
    ctx.save();
    if (run < FULL - 0.01) {
      const steps = Array.from({ length: 49 }, (_, i): Point => ringPoint(w, head - run + (run * i) / 48, RINGS * 1.3));
      ctx.beginPath(); ctx.moveTo(0, 0); for (const [x, y] of steps) ctx.lineTo(x * r, y * r); ctx.closePath(); ctx.clip();
    }
    ctx.drawImage(w.rings[front], -wide / 2, -wide / 2, wide, wide);
    ctx.restore();
    if (run < FULL - 0.05 && (Math.sin(head) > 0) === Boolean(front)) { const [x, y] = ringPoint(w, head, (100 / 118) * RINGS); ctx.save(); ctx.translate(x * r, y * r); glow(ctx, r * 0.3, [[0, '#ffffff'], [0.35, alpha('#d9f07a', 0.9)], [1, alpha('#a7ca28', 0)]]); ctx.restore(); }
  };
  ring(0);
  const size = spring(k), hot = 1 - clamp(k / 0.62);
  ctx.save();
  ctx.scale(size, size);
  ctx.rotate((1 - out(k)) * -0.9);
  ctx.drawImage(w.face!, -r, -r, 2 * r, 2 * r);
  if (hot > 0) glow(ctx, r * 1.005, [[0, alpha('#ffffff', hot)], [0.55, alpha('#eaffa0', hot)], [1, alpha('#b9dc3c', hot)]]);
  ctx.restore();
  ring(1);
}

/** The moon is thrown off its way, and comes back with the rings. */
function drawMoon(w: World, s: number) {
  if (!w.moon || s > 0.9) return;
  const { ctx, r, moon: { at: [x, y] } } = w, far = 1 + ((1 - Math.exp(-3 * s)) * r * 1.6) / (Math.hypot(x, y) || 1), size = r * 0.15, g = ctx.createRadialGradient(-size * 0.32, -size * 0.4, 0, 0, 0, size);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#d3d6cb'); g.addColorStop(1, '#85887d');
  ctx.save(); ctx.globalAlpha = 1 - clamp((s - 0.45) / 0.45); ctx.translate(x * far, y * far); circle(ctx, size, g); ctx.restore();
}

function drawBurst(w: World, t: number) {
  const { ctx, r } = w;
  if (t < CHARGE) {
    // It draws in first, and shines through every crack.
    const k = t / CHARGE;
    const wide = (r * 240) / 62, ring = (sheet?: HTMLCanvasElement) => { if (sheet) ctx.drawImage(sheet, -wide / 2, -wide / 2, wide, wide); };
    if (w.moon?.behind) drawMoon(w, 0);
    ctx.save(); ctx.scale(1 - 0.07 * out(k), 1 - 0.07 * out(k));
    ring(w.rings?.[0]);
    drawOpen(w, t, between(0.03, 0.085, k), 1.2 + k);
    glow(ctx, r * 1.02, [[0, alpha('#ffffff', 0.75 * k ** 2)], [0.6, alpha('#e6ff9a', 0.4 * k ** 2)], [1, alpha('#a7ca28', 0)]]);
    ring(w.rings?.[1]);
    ctx.restore();
    if (!w.moon?.behind) drawMoon(w, 0);
    return;
  }
  const s = t - CHARGE, k = w.r > 55 ? 0.72 : 1;
  for (const p of w.arcs) if (p.near < 0) drawPiece(w, p, s, true);
  if (s < 0.24) { const u = s / 0.24; glow(ctx, r * between(1.1, 2.9 * k, out(u)), [[0, alpha('#ffffff', 1 - u)], [0.32, alpha('#f1ffc0', 0.95 * (1 - u))], [0.66, alpha('#c9e65a', 0.45 * (1 - u))], [1, alpha('#a7ca28', 0)]]); }
  if (s < 0.62) {
    const u = s / 0.62;
    ctx.save();
    ctx.rotate(w.ring ? w.tilt : -0.32);
    for (const [flat, far, wide] of [[0.34, 3.7, 0.13], [0.42, 2.5, 0.06]]) { ctx.beginPath(); ctx.ellipse(0, 0, r * between(0.9, far * k, out(u)), r * between(0.9, far * k, out(u)) * flat, 0, 0, FULL); ctx.lineWidth = Math.max(0.6, r * wide * (1 - u)); ctx.strokeStyle = alpha('#a7ca28', 0.75 * (1 - u)); ctx.stroke(); }
    ctx.restore();
  }
  for (const p of w.pieces) drawPiece(w, p, s);
  for (const p of w.arcs) if (p.near > 0) drawPiece(w, p, s, true);
  drawMoon(w, s);
  drawBits(w, t);
  drawReturn(w, t);
}

/* One planet from the first tap to the end. */

const seconds = () => performance.now() / 1000;
function paint(w: World) {
  const now = seconds(), { ctx, canvas, dpr, half } = w;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr);
  if (w.burst) {
    const t = now - w.burst;
    // The drawing of the page comes back under the last picture, so nobody sees the change.
    if (t > WHOLE) w.host.removeAttribute('data-gone');
    if (t > END) return stop(w);
    drawBurst(w, t);
  } else {
    const second = w.hits[1], since = second ? now - second.when : 0;
    if (second && w.pieces.length && !calm()) { drawOpen(w, now, 0.03 * out(since / 0.2), 1 - clamp(since / 0.45)); if (since < 0.7) drawCracks(w, now); }
    else drawCracks(w, now);
    drawBits(w, now);
    // Then it lies still until the next tap, and nothing is drawn.
    if (now - w.hits.at(-1)!.when > 0.8) { w.frame = 0; return; }
  }
  w.frame = requestAnimationFrame(() => paint(w));
}
const run = (w: World) => { cancelAnimationFrame(w.frame); paint(w); };

function stop(w: World) {
  cancelAnimationFrame(w.frame);
  clearTimeout(w.heal);
  (w.burst ? w.canvas.parentElement ?? w.canvas : w.canvas).remove();
  w.host.removeAttribute('data-hit');
  w.host.removeAttribute('data-gone');
  worlds.delete(w.host);
}

/** The radius of a planet as it stands on the page. The apple is on Saturn, whose rings need the most room. */
const radius = (host: HTMLElement) => (host.offsetWidth / 2) * (host.classList.contains('saturn') ? 62 / 120 : 1);
/** Where on a planet somebody tapped, in its radii. A small one is easier to meet than it looks. */
function met(x: number, y: number): { host: HTMLElement; at: Point } | null {
  for (const host of document.querySelectorAll<HTMLElement>('[data-world]')) {
    const box = host.getBoundingClientRect(), r = radius(host), dx = x - box.x - box.width / 2, dy = y - box.y - box.height / 2, far = Math.hypot(dx, dy);
    if (r && far <= Math.max(r, 24)) { const k = 1 / Math.max(r, far); return { host, at: [dx * k, dy * k] }; }
  }
  return null;
}

function begin(host: HTMLElement, at: Point): World {
  const ring = host.classList.contains('saturn'), r = radius(host), half = Math.ceil(r * (r > 55 ? 4.2 : 5.2)), dpr = Math.min(3, devicePixelRatio || 1, 700 / half), canvas = blank(2 * half * dpr), random = chance((Math.random() * 1e9) | 0);
  const turned = ring ? new DOMMatrix(getComputedStyle(host.querySelector('.tilt')!).transform) : null;
  canvas.style.cssText = `width:${2 * half}px;height:${2 * half}px`;
  (host.querySelector('.up') ?? host).appendChild(canvas);
  const w: World = {
    host, light: host.dataset.world === 'light', ring, canvas, ctx: canvas.getContext('2d')!, r, half, dpr, tilt: turned ? Math.atan2(turned.b, turned.a) : 0, random,
    broken: shatter(at, random, r < 30 ? [4, 6, 7, 7] : [5, 7, 9, 10]), hits: [], bits: [], drawn: Promise.resolve(), pieces: [], arcs: [], burst: 0, frame: 0, heal: 0,
  };
  // Cut before it is needed. Without its picture (a browser that refuses it) the planet fades out and in.
  w.drawn = photograph(w).then(() => cutUp(w)).catch(() => { w.pieces = []; });
  worlds.set(host, w);
  host.dataset.hit = '';
  host.removeAttribute('data-near');
  return w;
}

/** A knock moves the whole planet away from the finger, and it swings back. */
function knock(w: World, at: Point, hard: number) {
  const long = Math.hypot(...at), [x, y] = long > 0.12 ? [-at[0] / long, -at[1] / long] : [0, 1], far = Math.min(9, w.r * 0.13) * hard, move = (k: number) => `${x * far * k}px ${y * far * k}px`;
  w.swing = w.host.animate({ translate: ['0 0', move(1), move(-0.42), move(0.16), '0 0'], rotate: ['0deg', `${at[0] * 7 * hard}deg`, `${at[0] * -3 * hard}deg`, '0deg', '0deg'], scale: ['1', '0.94', '1.03', '0.995', '1'], offset: [0, 0.18, 0.48, 0.74, 1] }, { duration: 380, easing: 'ease-out' });
}

async function hit(host: HTMLElement, at: Point) {
  const w = worlds.get(host) ?? begin(host, at), n = w.hits.length + 1, quiet = calm();
  if (w.burst || n > TAPS) return;
  clearTimeout(w.heal);
  const when = seconds(), r = w.random;
  w.hits.push({ at, when, hairs: Array.from({ length: n === 1 ? 4 : 6 }, (_, i): Point[] => {
    const a = ((i + r()) / 6) * FULL, far = between(0.14, 0.34, r()), bend = a + (r() - 0.5) * 1.3;
    return [at, [at[0] + Math.cos(a) * far * 0.55, at[1] + Math.sin(a) * far * 0.55], [at[0] + Math.cos(bend) * far, at[1] + Math.sin(bend) * far]];
  }) });
  if (n < TAPS) {
    if (!quiet) { knock(w, at, n === 1 ? 1 : 1.25); chips(w, at, when, n === 1 ? 7 : 12); navigator.vibrate?.(n === 1 ? 12 : 18); }
    run(w);
    // Whoever leaves it alone finds it whole again.
    w.heal = window.setTimeout(() => { w.canvas.animate({ opacity: [1, 0] }, { duration: quiet ? 0 : 700, easing: 'ease-in' }).finished.then(() => { if (w.hits.length === n) stop(w); }, () => {}); }, HEALS);
    return;
  }
  await w.drawn;
  if (quiet || !w.pieces.length) {
    w.host.dataset.gone = 'soft';
    w.canvas.animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' });
    setTimeout(() => stop(w), 900);
    return;
  }
  w.swing?.cancel();
  const moon = w.ring && host.querySelector('.moon.far > i')?.getBoundingClientRect(), box = host.getBoundingClientRect();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  if (moon) w.moon = { at: [moon.x + moon.width / 2 - x, moon.y + moon.height / 2 - y], behind: Number(getComputedStyle(host.querySelector('.moon.near')!).opacity) < 0.5 };
  // From here on the canvas draws all of it, over the words and the edge of the first screen. The planet waits in its place.
  host.dataset.gone = '';
  const room = document.createElement('div'), end = document.querySelector('[data-hero]')!.getBoundingClientRect().bottom + scrollY;
  room.style.cssText = `position:absolute;z-index:2;inset:0 0 auto;height:${end}px;overflow:hidden;overflow:clip;pointer-events:none`;
  room.setAttribute('aria-hidden', 'true');
  w.canvas.style.cssText += `;position:absolute;left:${x + scrollX - w.half}px;top:${y + scrollY - w.half}px`;
  document.body.appendChild(room).appendChild(w.canvas);
  w.burst = seconds();
  w.bits = [];
  explode(w, CHARGE);
  navigator.vibrate?.([10, 130, 45]);
  run(w);
}

const place = document.querySelector<HTMLElement>('[data-hero]');
if (place) {
  /** Buttons, links and fields come first, also where a planet floats close to one. */
  const free = (e: Event) => !(e.target as Element).closest('a, button, input, select, label, form');
  place.addEventListener('click', (e) => { const found = free(e) && met(e.clientX, e.clientY); if (found) void hit(found.host, found.at); });
  // Quick taps in a row neither mark a word nor make the page larger.
  place.addEventListener('mousedown', (e) => { if (free(e) && met(e.clientX, e.clientY)) e.preventDefault(); });
  place.style.touchAction = 'manipulation';
  place.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const host = free(e) ? met(e.clientX, e.clientY)?.host : null;
    place.style.cursor = host ? 'pointer' : '';
    for (const x of place.querySelectorAll('[data-world]')) x.toggleAttribute('data-near', x === host && !x.hasAttribute('data-hit'));
  });
  // The planets are as large as the heading. On another width the broken one would no longer fit.
  let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; worlds.forEach(stop); } });
}
