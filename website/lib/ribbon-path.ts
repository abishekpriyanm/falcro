// The gold line down the page (components/ribbon-line.tsx). Plain geometry, no DOM.
// lib/ribbon.ts is something else: the hero ring.

export type Point = { x: number; y: number };
const n = (v: number) => Math.round(v * 10) / 10;

// Leaves and enters every point vertically, so a sideways move stays inside the gap between two points' heights.
export function ribbonPath(points: Point[]): string {
  if (points.length < 2) return "";
  let d = `M ${n(points[0].x)} ${n(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (Math.abs(a.x - b.x) < 0.5) d += ` L ${n(b.x)} ${n(b.y)}`;
    else {
      const mid = (a.y + b.y) / 2;
      d += ` C ${n(a.x)} ${n(mid)}, ${n(b.x)} ${n(mid)}, ${n(b.x)} ${n(b.y)}`;
    }
  }
  return d;
}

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
