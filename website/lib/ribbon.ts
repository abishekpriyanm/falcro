// Sculptural 3D Mobius conveyor ribbon geometry, shared studio copper-bronze constants,
// exact wide-belt card projection (locked 1:1 with WebGL2 surface motion), and CPU fallback helpers.
// Parameter u runs [0, 2*PI] along a loop whose plane tilts smoothly from an upright hero oval (morph=0)
// to a stationary edge-to-edge horizontal brushed-bronze conveyor belt (morph=1) cradling projects inside its width.

export type V3 = [number, number, number];
export type View = { rotX: number; rotY: number; rotZ?: number; distance: number };
export type ProjectedPoint = { x: number; y: number; z: number };
export type MobiusFrame = { u: number; p: V3; tan: V3; w: V3; n: V3 };

export const TAU = Math.PI * 2;
export const FOUR_PI = Math.PI * 4;

export const DEFAULT_VIEW: View = { rotX: 0, rotY: -0.22, rotZ: 0, distance: 5.5 };
// The hero ring: a round loop leaning back, seen from a little closer than the belt. The three twists fall at the top
// right, the left and the bottom.
export const HERO_TILT = -0.44;
export const HERO_DISTANCE = 5;
export const ELLIPSE_RX = 1;
export const ELLIPSE_RY = 1;
export const DEFAULT_TWIST_CENTER = 0.03 * Math.PI;
export const DEFAULT_TWIST_OFFSET = -0.22 * Math.PI;
export const TWIST_SHAPE_AMP = 0.16;
export const HALF_WIDTH = 0.165;
export const HALF_THICKNESS = 0.026;
// Wide exhibition conveyor-belt proportions (computed dynamically in MobiusStage to cradle card height with gold lips).
export const RAIL_HALF_WIDTH = 0.68;
export const RAIL_HALF_THICKNESS = 0.042;
export const CONVEYOR_FLAT_K = 0.111;
// Angular spacing around the horizontal cylinder wrap so cards bend smoothly edge-on around both rims into the backside.
export const CONVEYOR_SPACING_RAD = 1.02;
export const CROWN_OFFSET = 1.18;
export const EDGE_THICKNESS = 0.62;
export const Z_WAVE = -0.11;
export const FILAMENT_V = 0.8;
export const ACCENT_COUNT = 5;
export const CREAM_RGB: [number, number, number] = [247, 241, 230];
export const CREAM_SRGB: V3 = [247 / 255, 241 / 255, 230 / 255];

const GEOM_BEVEL_SLOPE = ((CROWN_OFFSET - EDGE_THICKNESS) * HALF_THICKNESS) / HALF_WIDTH;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
};
export const smootherstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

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

/** Shared live pose updated once per rAF inside MobiusStage; drives WebGL2, 2D fallback, and conveyor cards. */
export type MobiusPose = {
  morph: number; // 0 = upright hero oval, 1 = stationary horizontal stadium Mobius conveyor belt
  exit: number; // 0 = fully visible, 1 = coiled gently & faded after #work
  beltPos: number; // continuous project index [0 .. count - 1]
  beltOffset: number; // longitudinal belt surface scroll phase (radians) matching card motion
  rotY: number; // subtle hero yaw -> strictly 0 in conveyor mode (loop itself stays STILL)
  ellipseRx: number; // live X semi-axis in ring units
  ellipseRy: number; // live Y (hero) / Z-depth (conveyor) semi-axis in ring units
  halfWidth: number; // live belt half-width (2nd longest dimension — frames card height)
  halfThick: number; // live belt half-thickness (3rd dimension — chamfered bronze edge)
  planeTilt: number; // 0 upright (XY) -> -PI/2 horizontal orbit (XZ)
  camTiltX: number; // camera pitch looking down onto the closed 3D orbit loop
  camTiltZ: number; // subtle banking roll during the hero -> orbit flip
  cameraDistance: number; // dynamic perspective camera distance (5.5 hero -> ~4.0 orbit)
  centerX: number; // viewport CSS px
  centerY: number; // viewport CSS px
  pxScale: number; // CSS px per ring unit
  cardHeightPx: number; // live target card height matching belt width
  cardWidthPx: number; // live target card width
  filamentS: number; // scroll-coupled molten-gold edge highlight offset
  active: boolean; // false pauses rAF after #work exits cleanly
  isDesktop: boolean;
  projectCount: number;
};

export type BeltFrameListener = (pose: MobiusPose) => void;
const beltListeners = new Set<BeltFrameListener>();
let lastBeltPose: MobiusPose | null = null;

export function subscribeBeltPose(fn: BeltFrameListener): () => void {
  beltListeners.add(fn);
  if (lastBeltPose) fn(lastBeltPose);
  return () => {
    beltListeners.delete(fn);
  };
}

export function publishBeltPose(pose: MobiusPose): void {
  lastBeltPose = pose;
  for (const fn of beltListeners) fn(pose);
}

/** Rigid-body rotation matching MOBIUS_VERT: planeTilt (X) -> yaw (Y) -> camera pitch (X) -> bank (Z). */
export function rotateBeltPoint(
  [x, y, z]: V3,
  planeTilt: number,
  rotY: number,
  camTiltX: number,
  camTiltZ: number
): V3 {
  const cp = Math.cos(planeTilt);
  const sp = Math.sin(planeTilt);
  const y1 = y * cp - z * sp;
  const z1 = y * sp + z * cp;

  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const x2 = x * cy + z1 * sy;
  const z2 = -x * sy + z1 * cy;

  const cx = Math.cos(camTiltX);
  const sx = Math.sin(camTiltX);
  const y3 = y1 * cx - z2 * sx;
  const z3 = y1 * sx + z2 * cx;

  const cz = Math.cos(camTiltZ);
  const sz = Math.sin(camTiltZ);
  return [x2 * cz - y3 * sz, x2 * sz + y3 * cz, z3];
}

/** C∞ closed loop centerline in local XY plane (zero-curvature flat front straightaway when morph = 1). */
export function conveyorLocalCenter(u: number, rx: number, ry: number, morph: number, zWave = 0): V3 {
  const flat = CONVEYOR_FLAT_K * morph;
  return [rx * Math.cos(u), ry * (Math.sin(u) + flat * Math.sin(3 * u)), zWave * Math.sin(u)];
}

/** Exact 3D cylindrical wrap projection: cards ride solid across the wide belt, bend inward to +/-90 deg at both rims,
 *  and tuck behind the backside (no mid-air opacity vanishing). */
export function projectConveyorCard(index: number, pose: MobiusPose) {
  const rawDeltaU = (index - pose.beltPos) * CONVEYOR_SPACING_RAD;
  const deltaU = ((((rawDeltaU + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  const absDelta = Math.abs(deltaU);
  const cosD = Math.cos(deltaU);
  const sinD = Math.sin(deltaU);

  // Cylinder track spans cleanly just inside the full-width belt edges so the +/-90 deg bend is unmistakably visible
  const vpW = pose.centerX * 2;
  const trackRx = Math.min(vpW * 0.455, pose.ellipseRx * pose.pxScale * 0.9);
  const trackRz = Math.max(150, Math.min(340, vpW * 0.235));

  // True elliptical front-to-back wrap coordinates around the wide gold belt
  const x = pose.centerX + trackRx * sinD;
  const zOffset = trackRz * (cosD - 1); // 0 at front center .. -trackRz at side rim .. -2*trackRz at far back
  const dPersp = 1120;
  const persp = dPersp / Math.max(360, dPersp - zOffset);

  // Follow the belt's gentle perspective depth so turning cards stay tucked cleanly inside the top & bottom gold lips
  const frontY = -(pose.ellipseRy * (1 - CONVEYOR_FLAT_K) + pose.halfThick * 1.15);
  const frontRef = rotateBeltPoint([0, frontY, 0], -Math.PI * 0.5, 0, pose.camTiltX, pose.camTiltZ);
  const refPersp = pose.cameraDistance / Math.max(0.4, pose.cameraDistance - frontRef[2]);
  const baseY = pose.centerY - frontRef[1] * pose.pxScale * refPersp;
  const y = baseY + (1 - cosD) * 4;

  // Real physical bend angle matching the cylinder tangent: 0° straight-on -> +/-58° side -> +/-90° edge-on into backside
  const rotYDeg = Math.max(-90, Math.min(90, (deltaU * 180) / Math.PI));

  // Card stays physically solid on the entire front hemisphere (cosD > 0) and tucks behind the belt past +/-90°
  const onFront = cosD > 0.015;
  const frontFocus = clamp01(1 - absDelta / (CONVEYOR_SPACING_RAD * 0.96));
  const focusEase = smootherstep(0, 1, frontFocus);
  // Subtle warm bronze shadow as the card bends away from the studio key light into the side turn
  const turnShade = clamp01(smootherstep(0.24, 0.96, Math.abs(sinD)) * 0.34);

  return {
    x,
    y,
    z: zOffset,
    deltaU,
    cosD,
    onFront,
    frontFocus,
    focusEase,
    turnShade,
    relScale: persp,
    rotYDeg,
  };
}

/** Smooth C∞ plateaued Mobius twist angle: flat upright across front straightaway, full 3*PI twist on back/side arc. */
export function mobiusAlpha(u: number, twistOffset: number, morph: number): number {
  const heroAlpha = u * 1.5 + twistOffset + TWIST_SHAPE_AMP * Math.sin(u - DEFAULT_TWIST_CENTER);
  const uShift = u + Math.PI * 0.5;
  const flatten = -0.96 * Math.sin(uShift) - 0.26 * Math.sin(2 * uShift);
  const beltAlpha = Math.PI * 0.5 + uShift * 1.5 + flatten;
  return mix(heroAlpha, beltAlpha, morph);
}

export function angularDist(a: number, b: number, period = TAU): number {
  let d = (((a - b) % period) + period) % period;
  if (d > period * 0.5) d = period - d;
  return d;
}

/** Elliptical centerline (screen-down Y convention for 2D fallback; WebGL uses +Y up). */
export function centre(u: number, rx = ELLIPSE_RX, ry = ELLIPSE_RY, morph = 0): V3 {
  const p = conveyorLocalCenter(u, rx, ry, morph, Z_WAVE * (1 - morph));
  return [p[0], -p[1], p[2]];
}

/** Crisp diamond/chamfered hexagonal ribbon profile symmetric under phi -> phi + PI. */
export function bezelCrossSection(phi: number): [number, number] {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const p = 8.0;
  const denom = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p) + 1e-6, 1 / p);
  const xs = c / denom;
  const ys = s / denom;
  const ridge = 1.18 - 0.34 * Math.abs(xs);
  return [xs, ys * ridge];
}

/** Orthonormal Mobius frame at angle u with 3-half-twist (3*PI) architectural ribbon roll. */
export function frame(
  u: number,
  twistOffset = DEFAULT_TWIST_OFFSET,
  ripple = 0,
  _twistCenter = DEFAULT_TWIST_CENTER,
  rx = ELLIPSE_RX,
  ry = ELLIPSE_RY,
  morph = 0
): MobiusFrame {
  const p = centre(u, rx, ry, morph);
  const tan = norm(sub(centre(u + 1e-3, rx, ry, morph), centre(u - 1e-3, rx, ry, morph)));
  const radRaw = norm([ry * Math.cos(u), -rx * Math.sin(u), 0]);
  const radProj = sub(radRaw, mul(tan, dot(radRaw, tan)));
  const rad = Math.hypot(radProj[0], radProj[1], radProj[2]) > 1e-4 ? norm(radProj) : ([0, 0, 1] as V3);
  const bin = norm(cross(rad, tan));
  const alpha = mobiusAlpha(u, twistOffset, morph) + ripple;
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
export function surfacePoint(
  f: MobiusFrame,
  v: number,
  tOffset: number,
  view: View,
  halfWidth = HALF_WIDTH,
  halfThick = HALF_THICKNESS
): ProjectedPoint {
  const pos = add(f.p, add(mul(f.w, v * halfWidth), mul(f.n, tOffset * halfThick)));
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

const LIGHT_KEY = norm([-0.48, -0.62, 0.62]);
const LIGHT_RIM = norm([0.55, 0.45, 0.42]);

export function shade(n: V3, view: View): number {
  return Math.max(0, dot(rotate(n, view), LIGHT_KEY));
}

const GOLD_STOPS: [number, number, number, number][] = [
  [0, 92, 51, 18],
  [0.36, 178, 109, 46],
  [0.72, 230, 172, 95],
  [1, 250, 224, 166],
];

const GUNMETAL_STOPS: [number, number, number, number][] = [
  [0, 92, 51, 18],
  [0.38, 122, 70, 24],
  [0.72, 153, 90, 34],
  [1, 178, 109, 46],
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

export function rimPolarity(s: number): number {
  return Math.cos((s - DEFAULT_TWIST_CENTER) * 0.5);
}

export function rimColor(s: number, rn: V3, boost = 0): [number, number, number] {
  const pol = rimPolarity(s);
  const lit = Math.max(0, dot(rn, LIGHT_KEY));
  const t = clamp01(0.5 + 0.46 * pol + 0.14 * (lit - 0.35));
  const darkRim: [number, number, number] = [122, 70, 24];
  const brightRim = gold(Math.min(1, 0.78 + 0.2 * lit + boost * 0.15));
  return mixRgb(darkRim, brightRim, t);
}
