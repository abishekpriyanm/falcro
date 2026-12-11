// Sculptural 3D Mobius circle geometry, shared studio bronze/gunmetal constants,
// and CPU fallback shading helpers.
// Parameter u runs [0, 2*PI] along a circular centerline of radius 1 with a subtle Z wave,
// while the chamfered watch-bezel cross-section executes a 180-degree half-twist
// (alpha = u * 0.5 + twistOffset + 0.38 * sin(u - twistCenter) + ripple).

export type V3 = [number, number, number];
export type View = { rotX: number; rotY: number; rotZ?: number; distance: number };
export type ProjectedPoint = { x: number; y: number; z: number };
export type MobiusFrame = { u: number; p: V3; tan: V3; w: V3; n: V3 };

export const TAU = Math.PI * 2;
export const FOUR_PI = Math.PI * 4;

export const DEFAULT_VIEW: View = { rotX: 0.44, rotY: -0.22, rotZ: 0, distance: 5.0 };
// Circular Mobius centerline with subtle Z wave matching falcro-mark.png proportions.
export const ELLIPSE_RX = 1.0;
export const ELLIPSE_RY = 1.0;
// Places the primary 180-degree edge-on crossover twist cleanly in the open visible right-hand arch (~2:55-3:00, u = -0.03*PI) above the horizon line.
export const DEFAULT_TWIST_CENTER = -0.03 * Math.PI;
export const DEFAULT_TWIST_OFFSET = 0.515 * Math.PI;
export const TWIST_SHAPE_AMP = 0.38;
export const HALF_WIDTH = 0.15;
export const HALF_THICKNESS = 0.032;
export const CROWN_OFFSET = 1.063; // subtle two-plane architectural spine ridge at v = 0
export const EDGE_THICKNESS = 0.48; // crisp chamfered edge multiplier at v = +/-1
export const Z_WAVE = 0.11;
export const FILAMENT_V = 0.8;
export const ACCENT_COUNT = 5;
export const CREAM_RGB: [number, number, number] = [247, 241, 230];
export const CREAM_SRGB: V3 = [247 / 255, 241 / 255, 230 / 255];

const GEOM_BEVEL_SLOPE = ((CROWN_OFFSET - EDGE_THICKNESS) * HALF_THICKNESS) / HALF_WIDTH;

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export function angularDist(a: number, b: number, period = TAU): number {
  let d = (((a - b) % period) + period) % period;
  if (d > period * 0.5) d = period - d;
  return d;
}

/** Circular centerline with subtle Z wave (screen-down Y convention for 2D fallback). */
export function centre(u: number): V3 {
  return [ELLIPSE_RX * Math.cos(u), ELLIPSE_RY * Math.sin(u), Z_WAVE * Math.sin(u)];
}

/** Sculpted chamfered watch-bezel cross-section symmetric under phi -> phi + PI. */
export function bezelCrossSection(phi: number): [number, number] {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const p = 3.2;
  const denom = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p) + 1e-6, 1 / p);
  const xs = c / denom;
  const ys = s / denom;
  const ridge = 1.08 - 0.14 * Math.sqrt(xs * xs + 0.014);
  return [xs, ys * ridge];
}

/** Orthonormal Mobius frame at angle u with concentrated 180-degree twist roll around twistCenter. */
export function frame(
  u: number,
  twistOffset = DEFAULT_TWIST_OFFSET,
  ripple = 0,
  twistCenter = DEFAULT_TWIST_CENTER
): MobiusFrame {
  const p = centre(u);
  const tan = norm(sub(centre(u + 1e-3), centre(u - 1e-3)));
  const radRaw = norm([ELLIPSE_RY * Math.cos(u), ELLIPSE_RX * Math.sin(u), 0]);
  const rad = norm(sub(radRaw, mul(tan, dot(radRaw, tan))));
  const bin = norm(cross(rad, tan));
  const alpha = u * 0.5 + twistOffset + TWIST_SHAPE_AMP * Math.sin(u - twistCenter) + ripple;
  const w = add(mul(rad, Math.cos(alpha)), mul(bin, Math.sin(alpha)));
  const n = norm(cross(w, tan));
  return { u, p, tan, w, n };
}

export function rotate([x, y, z]: V3, view: View): V3 {
  let x0 = x;
  let y0 = y;
  if (view.rotZ) {
    const cz = Math.cos(view.rotZ);
    const sz = Math.sin(view.rotZ);
    x0 = x * cz - y * sz;
    y0 = x * sz + y * cz;
  }
  const cx = Math.cos(view.rotX);
  const sx = Math.sin(view.rotX);
  const y1 = y0 * cx - z * sx;
  const z1 = y0 * sx + z * cx;
  const cy = Math.cos(view.rotY);
  const sy = Math.sin(view.rotY);
  return [x0 * cy + z1 * sy, y1, -x0 * sy + z1 * cy];
}

export function projectRotated([rx, ry, rz]: V3, distance: number): ProjectedPoint {
  const denom = Math.max(0.25, distance - rz);
  const f = distance / denom;
  return { x: rx * f, y: ry * f, z: rz };
}

export function project(p: V3, view: View): ProjectedPoint {
  return projectRotated(rotate(p, view), view.distance);
}

/** Projects a point on the 3D ribbon cross-section: v across width [-1..1], tOffset across thickness. */
export function surfacePoint(f: MobiusFrame, v: number, tOffset: number, view: View): ProjectedPoint {
  const pos = add(f.p, add(mul(f.w, v * HALF_WIDTH), mul(f.n, tOffset * HALF_THICKNESS)));
  return project(pos, view);
}

export const point = (u: number, v: number, view: View, f = frame(u), tOffset = 0): ProjectedPoint =>
  surfacePoint(f, v, tOffset, view);

/** Geometric normal of a beveled sub-facet (sideSign: +/-1 for +n/-n, halfSign: +/-1 for +w/-w). */
export function facetGeomNormal(f: MobiusFrame, sideSign: number, halfSign: number): V3 {
  return norm(add(mul(f.n, sideSign), mul(f.w, halfSign * GEOM_BEVEL_SLOPE)));
}

/** Stylized metallic bevel normal for crisp two-facet bronze contrast matching falcro-mark.png. */
export function facetShadeNormal(f: MobiusFrame, sideSign: number, halfSign: number): V3 {
  return norm(add(mul(f.n, sideSign), mul(f.w, halfSign * 0.36)));
}

// Primary upper-left studio key light and opposite warm rim light
const LIGHT_KEY = norm([-0.48, -0.62, 0.62]);
const LIGHT_RIM = norm([0.55, 0.45, 0.42]);

export function shade(n: V3, view: View): number {
  return Math.max(0, dot(rotate(n, view), LIGHT_KEY));
}

/** Studio brushed bronze-gold palette (#7a4c17 -> #b07a35 -> #d8a75c -> #fff1d0). */
const GOLD_STOPS: [number, number, number, number][] = [
  [0, 122, 76, 23],
  [0.34, 176, 122, 53],
  [0.64, 216, 167, 92],
  [0.86, 240, 210, 154],
  [1, 255, 241, 208],
];

/** Deep espresso-gunmetal shadow palette (#1d1916 -> #2a241e -> #382e25 -> #684f34). */
const GUNMETAL_STOPS: [number, number, number, number][] = [
  [0, 29, 25, 22],
  [0.38, 42, 36, 30],
  [0.72, 56, 46, 37],
  [1, 104, 79, 52],
];

function sampleStops(stops: [number, number, number, number][], k: number): [number, number, number] {
  const x = clamp01(k);
  for (let i = 1; i < stops.length; i++) {
    const [a, r0, g0, b0] = stops[i - 1];
    const [b, r1, g1, b1] = stops[i];
    if (x <= b) {
      const u = (x - a) / (b - a);
      return [Math.round(mix(r0, r1, u)), Math.round(mix(g0, g1, u)), Math.round(mix(b0, b1, u))];
    }
  }
  const [, r, g, b] = stops[stops.length - 1];
  return [r, g, b];
}

export const gold = (k: number): [number, number, number] => sampleStops(GOLD_STOPS, k);
export const gunmetal = (k: number): [number, number, number] => sampleStops(GUNMETAL_STOPS, k);

export function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = clamp01(t);
  return [
    Math.round(mix(a[0], b[0], k)),
    Math.round(mix(a[1], b[1], k)),
    Math.round(mix(a[2], b[2], k)),
  ];
}

export function shadeBroadFace(
  rn: V3,
  rp: V3,
  facetBias: number,
  distance: number,
  pointerLight?: V3,
  pointerPull = 0
): [number, number, number] {
  const toCam = norm([-rp[0], -rp[1], distance - rp[2]]);
  const ndotl = dot(rn, LIGHT_KEY);
  const rim = Math.max(0, dot(rn, LIGHT_RIM));
  const fresnel = Math.pow(1 - Math.max(0, dot(rn, toCam)), 3.2);

  const halfKey = norm(add(LIGHT_KEY, toCam));
  const spec = Math.pow(Math.max(0, dot(rn, halfKey)), 26);

  let pullSpec = 0;
  if (pointerLight && pointerPull > 0.001) {
    const halfPtr = norm(add(pointerLight, toCam));
    pullSpec = Math.pow(Math.max(0, dot(rn, halfPtr)), 14) * pointerPull;
  }

  const bronzeFactor = smoothstep(-0.16, 0.34, ndotl + facetBias * 0.08);
  const goldK =
    0.06 +
    0.46 * Math.max(0, ndotl) +
    0.36 * spec +
    0.3 * pullSpec +
    0.08 * rim +
    0.16 * fresnel +
    facetBias * 0.05;
  const gunmetalK =
    0.14 +
    0.56 * smoothstep(-0.85, 0.18, ndotl) +
    0.22 * rim +
    0.18 * pullSpec;

  return mixRgb(gunmetal(gunmetalK), gold(goldK), bronzeFactor);
}

export function shadeEdgeWall(rn: V3, rp: V3, distance: number): [number, number, number] {
  const toCam = norm([-rp[0], -rp[1], distance - rp[2]]);
  const ndotl = dot(rn, LIGHT_KEY);
  const rim = Math.max(0, dot(rn, LIGHT_RIM));
  const halfKey = norm(add(LIGHT_KEY, toCam));
  const spec = Math.pow(Math.max(0, dot(rn, halfKey)), 18);

  const gunmetalK = 0.12 + 0.56 * Math.max(0, ndotl * 0.65 + 0.35) + 0.24 * rim + 0.22 * spec;
  const base = gunmetal(gunmetalK);
  const warmCatch = smoothstep(0.42, 0.92, ndotl + spec * 0.45);
  return mixRgb(base, gold(0.56 + 0.3 * spec), warmCatch * 0.4);
}

/** Continuous 4*PI rim polarity in [-1, +1] centered at the ~2:55-3:00 twist. */
export function rimPolarity(s: number): number {
  return Math.cos((s - DEFAULT_TWIST_CENTER) * 0.5);
}

export function rimColor(s: number, rn: V3, boost = 0): [number, number, number] {
  const pol = rimPolarity(s);
  const lit = Math.max(0, dot(rn, LIGHT_KEY));
  const t = clamp01(0.5 + 0.46 * pol + 0.14 * (lit - 0.35));
  const darkRim: [number, number, number] = [38, 32, 26];
  const brightRim = gold(Math.min(1, 0.78 + 0.2 * lit + boost * 0.15));
  return mixRgb(darkRim, brightRim, t);
}
