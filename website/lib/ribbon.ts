// Geometry for the hero's gold ribbon: a flat band bent into a figure-eight (the infinity loop of
// "from idea to support, and round again"). It lies face-on round both loops and turns edge-on where it
// crosses itself, passing over at one crossing and under at the other.
// Screen axes: x right, y down, z toward the viewer.

export type V3 = [number, number, number];
export type View = { rotX: number; rotY: number; distance: number };

export const DEFAULT_VIEW: View = { rotX: 0.32, rotY: 0.22, distance: 5 };
const LIFT = 0.16; // how far the crossings sit apart in depth
const STRETCH_Y = 1.32; // a rounder eight than the textbook lemniscate
export const HALF_WIDTH = 0.042;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

/** centre line: a lemniscate of Bernoulli, lifted in z so it crosses over at one point and under at the other */
function centre(t: number): V3 {
  const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
  return [c / d, ((s * c) / d) * STRETCH_Y, LIFT * s];
}

/** a point on the band and its surface normal; v runs -1…1 across the band (beyond that for the wires) */
export function frame(t: number) {
  const p = centre(t);
  const tan = norm(sub(centre(t + 1e-3), centre(t - 1e-3)));
  const side = norm([-tan[1], tan[0], 0]); // across the band, in the plane of the eight
  const up = norm(sub([0, 0, 1], mul(tan, tan[2]))); // toward the viewer
  const s = Math.sin(t);
  const phi = (Math.PI / 2) * s * s * 0.92; // face-on round the loops, nearly edge-on at the crossing
  const w = add(mul(side, Math.cos(phi)), mul(up, Math.sin(phi)));
  return { p, w, n: norm(cross(tan, w)) };
}

export function rotate([x, y, z]: V3, view: View): V3 {
  const cx = Math.cos(view.rotX), sx = Math.sin(view.rotX);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  const cy = Math.cos(view.rotY), sy = Math.sin(view.rotY);
  return [x * cy + z1 * sy, y1, -x * sy + z1 * cy];
}

export function project(p: V3, view: View) {
  const [x, y, z] = rotate(p, view);
  const f = view.distance / (view.distance - z);
  return { x: x * f, y: y * f, z };
}

export const point = (t: number, v: number, view: View, f = frame(t)) =>
  project(add(f.p, mul(f.w, v * HALF_WIDTH)), view);

// light from the upper left, in front
const LIGHT = norm([-0.45, -0.6, 0.66]);
export function shade(n: V3, view: View) {
  return Math.abs(dot(rotate(n, view), LIGHT));
}

/** five-stop metallic gold, dark bronze to pale highlight */
const STOPS: [number, number, number, number][] = [
  [0, 122, 76, 23],
  [0.35, 176, 122, 53],
  [0.62, 216, 167, 92],
  [0.86, 240, 210, 154],
  [1, 255, 244, 216],
];
export function gold(k: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, k));
  for (let i = 1; i < STOPS.length; i++) {
    const [a, ...ca] = STOPS[i - 1];
    const [b, ...cb] = STOPS[i];
    if (x <= b) {
      const u = (x - a) / (b - a);
      return [0, 1, 2].map((j) => Math.round(ca[j] + (cb[j] - ca[j]) * u)) as [number, number, number];
    }
  }
  return [255, 244, 216];
}
