// The gold ribbon down the page (components/ribbon-line.tsx). Plain geometry, no DOM.
// lib/ribbon.ts is something else: the hero ring.

export type Point = { x: number; y: number };
const n = (v: number) => Math.round(v * 10) / 10;

export type Sample = { y: number; length: number };

// How much of the line to show when the reader has reached height y. Samples run from start to end.
export function lengthAtY(samples: Sample[], y: number): number {
  if (samples.length === 0 || y <= samples[0].y) return 0;
  const last = samples[samples.length - 1];
  if (y >= last.y) return last.length;
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].y <= y) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const t = b.y === a.y ? 1 : (y - a.y) / (b.y - a.y);
  return a.length + (b.length - a.length) * t;
}

/*
  The line as a slim ribbon: two strands side by side that swap places at every turn, one passing over the other.
  On long straights they also cross now and then, so the phone's line, which is nearly all straight, keeps the look.
  All of this is worked out once per layout; drawing only cuts outlines from it.
*/
export type Strand = { x: number; y: number; half: number; lit: number }; // half: half its width. lit: 0 deep bronze, 1 bright
export type RibbonSample = Sample & Point & { nx: number; ny: number; strands: [Strand, Strand] };

const STEP = 5; // px between samples
const APART = 2.9; // how far each strand sits from the middle on a straight
const SWELL = 4.2; // how much further out in the widest turn
const EVERY = 400; // px of straight line per crossing
const CROSS = 230; // px a crossing takes on a straight
const JOIN = 46; // px over which the strands meet at either end of the line
const TIP = 34; // px over which the growing end narrows to a point

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const n2 = (v: number) => Math.round(v * 100) / 100;

export function ribbonSamples(points: Point[]): RibbonSample[] {
  if (points.length < 2) return [];
  // The middle line, as a row of points. It leaves and enters every mark vertically, so a sideways move stays inside
  // the gap between two marks' heights.
  const mid: { x: number; y: number; dx: number; dy: number; length: number; swell: number; turn: number }[] = [];
  const turns: { from: number; to: number }[] = [];
  let length = 0;
  let straight = 0; // where the current straight run began
  let came = 1; // the way the last turn went: 1 right, -1 left
  // The bright strand is the upper one in a turn. For it to be the upper one again in the next turn, the strands must
  // cross an odd number of times between turns that go opposite ways, and an even number otherwise.
  const crossStraight = (to: number, goes?: number) => {
    if (to - straight < 1) return;
    let count = Math.floor((to - straight) / EVERY);
    if (goes && (count % 2 === 1) !== (goes !== came)) count += count ? -1 : 1;
    const span = Math.min(CROSS, (to - straight) * 0.8);
    for (let k = 1; k <= count; k++) {
      const at = straight + ((to - straight) * k) / (count + 1);
      turns.push({ from: at - span / 2, to: at + span / 2 });
    }
  };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const w = points[i].x - a.x;
    const h = points[i].y - a.y;
    if (Math.hypot(w, h) < 0.5) continue;
    const turning = Math.abs(w) >= 4; // less is a card border, not a turn
    if (turning) crossStraight(length, Math.sign(w));
    const began = length;
    const steps = Math.max(2, Math.ceil((Math.abs(w) + Math.abs(h)) / STEP));
    for (let k = mid.length ? 1 : 0; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      const x = turning ? a.x + w * (3 * u * t * t + t ** 3) : a.x + w * t;
      const y = turning ? a.y + h * (1.5 * u * u * t + 1.5 * u * t * t + t ** 3) : a.y + h * t;
      const dx = turning ? 6 * u * t * w : w;
      const dy = turning ? h * (1.5 * u * u + 1.5 * t * t) : h;
      const d = Math.hypot(dx, dy) || 1;
      const last = mid[mid.length - 1];
      if (last) length += Math.hypot(x - last.x, y - last.y);
      mid.push({ x, y, dx: dx / d, dy: dy / d, length, swell: turning ? Math.sin(Math.PI * t) ** 2 * clamp(Math.abs(w) / 420) : 0, turn: turning ? Math.sign(w) : 0 });
    }
    if (turning) {
      turns.push({ from: began + (length - began) * 0.22, to: began + (length - began) * 0.78 });
      straight = length;
      came = Math.sign(w);
    }
  }
  crossStraight(length);

  let bright = 1; // how bright strand 0 is, from -1 to 1. It changes inside turns and holds along straights.
  return mid.map(({ x, y, dx, dy, length: at, swell, turn }) => {
    const angle = Math.PI * turns.reduce((sum, t) => sum + smooth((at - t.from) / (t.to - t.from)), 0);
    const ends = smooth(at / JOIN) * smooth((length - at) / JOIN);
    const nx = dy;
    const ny = -dx;
    if (turn) bright = turn * Math.cos(angle);
    const strand = (phase: number): Strand => {
      const side = Math.cos(angle + phase);
      const over = Math.max(0, Math.sin(angle + phase));
      const off = (APART + SWELL * swell) * side * ends;
      // the strand underneath narrows to a point before it passes below, as the logo's feathers do
      const under = Math.sin(angle + phase) < -0.02 ? smooth((Math.abs(side) - 0.5) / 0.5) : 1;
      const shine = phase ? -bright : bright;
      const half = (1.2 + 0.25 * shine + 1.45 * swell) * (1 + 0.4 * over) * (1 - (1 - under) * ends);
      const lit = clamp(0.5 + 0.42 * shine + 0.15 * over);
      return { x: x + nx * off, y: y + ny * off, half, lit };
    };
    return { x, y, length: at, nx, ny, strands: [strand(0), strand(Math.PI)] };
  });
}

// The outline of one strand between two samples, as far as the line is drawn. A finished piece passes shown = Infinity.
export function strandOutline(samples: RibbonSample[], strand: 0 | 1, from: number, to: number, shown: number): string {
  const there: string[] = [];
  const back: string[] = [];
  for (let i = from; i <= to; i++) {
    const s = samples[i];
    if (s.length > shown) break;
    const { half } = s.strands[strand];
    // run a hair past the end, so no join shows between two pieces
    const x = s.strands[strand].x - (i === to ? s.ny * 0.5 : 0);
    const y = s.strands[strand].y + (i === to ? s.nx * 0.5 : 0);
    const w = half * Math.sqrt(clamp((shown - s.length) / TIP));
    there.push(`${n2(x + s.nx * w)} ${n2(y + s.ny * w)}`);
    back.push(`${n2(x - s.nx * w)} ${n2(y - s.ny * w)}`);
  }
  return there.length < 2 ? "" : `M${there.join("L")}L${back.reverse().join("L")}Z`;
}

// True once the growing end has moved past a piece, so its outline no longer changes.
export const isSettled = (samples: RibbonSample[], to: number, shown: number) => samples[to].length + TIP <= shown;

// The order's way across: out of the customer's card, along the line, and into the owner's card, with rounded corners.
export function orderPath(from: Point, railX: number, to: Point): string {
  const down = Math.sign(to.y - from.y) || 1;
  const r1 = Math.min(22, Math.abs(railX - from.x), Math.abs(to.y - from.y) / 2);
  const r2 = Math.min(22, Math.abs(to.x - railX), Math.abs(to.y - from.y) / 2);
  const out = railX - Math.sign(railX - from.x) * r1;
  const back = railX + Math.sign(to.x - railX) * r2;
  return [
    `M ${n(from.x)} ${n(from.y)} L ${n(out)} ${n(from.y)}`,
    `Q ${n(railX)} ${n(from.y)} ${n(railX)} ${n(from.y + down * r1)}`,
    `L ${n(railX)} ${n(to.y - down * r2)}`,
    `Q ${n(railX)} ${n(to.y)} ${n(back)} ${n(to.y)} L ${n(to.x)} ${n(to.y)}`,
  ].join(" ");
}
