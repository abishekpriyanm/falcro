// Möbius band geometry, shared by the intro (static SVG, rendered on the server) and the hero (live canvas).
// The band is drawn as a ruled surface: N straight "rungs" across its width, plus its single edge.
//   x = (R + v·cos(u/2))·cos u,  y = (R + v·cos(u/2))·sin u,  z = v·sin(u/2),  u ∈ [0, 2π), v ∈ [-W, W]
// One loop, one edge, no inside or outside: the falcon-and-crow idea of one team doing the whole job.

export type Vec3 = [number, number, number];
export type View = { spin: number; tiltX: number; tiltY: number; distance: number };

export const BAND = { R: 1, W: 0.5 };
// chosen so the half-twist faces the viewer on the left (compared against five other angles)
export const DEFAULT_VIEW: View = { spin: -1.2, tiltX: 1.05, tiltY: -0.25, distance: 4.4 };

export function bandPoint(u: number, v: number, { R, W } = BAND): Vec3 {
  const r = R + v * W * Math.cos(u / 2);
  return [r * Math.cos(u), r * Math.sin(u), v * W * Math.sin(u / 2)];
}

// rotate about Z (spin), then X (tilt toward the viewer), then Y (a slight turn), then project with perspective
export function project([x, y, z]: Vec3, view: View): { x: number; y: number; depth: number } {
  const cs = Math.cos(view.spin), ss = Math.sin(view.spin);
  let x1 = x * cs - y * ss;
  let y1 = x * ss + y * cs;
  let z1 = z;
  const cx = Math.cos(view.tiltX), sx = Math.sin(view.tiltX);
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;
  y1 = y2;
  z1 = z2;
  const cy = Math.cos(view.tiltY), sy = Math.sin(view.tiltY);
  const x3 = x1 * cy + z1 * sy;
  const z3 = -x1 * sy + z1 * cy;
  x1 = x3;
  z1 = z3;
  const f = view.distance / (view.distance - z1);
  return { x: x1 * f, y: y1 * f, depth: z1 };
}

export type Rung = { x1: number; y1: number; x2: number; y2: number; depth: number; u: number };

/** Rungs across the band. `phase` slides them along the loop, which reads as endless motion. */
export function rungs(count: number, view: View, phase = 0): Rung[] {
  const out: Rung[] = [];
  for (let i = 0; i < count; i++) {
    const u = ((i / count) * Math.PI * 2 + phase) % (Math.PI * 2);
    const a = project(bandPoint(u, -1), view);
    const b = project(bandPoint(u, 1), view);
    out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, depth: (a.depth + b.depth) / 2, u });
  }
  return out;
}

/** The band's single edge: v = 1 traced twice round (u ∈ [0, 4π]) closes on itself. */
export function edge(steps: number, view: View): { x: number; y: number; depth: number }[] {
  const pts = [];
  for (let i = 0; i <= steps; i++) pts.push(project(bandPoint((i / steps) * Math.PI * 4, 1), view));
  return pts;
}

/** depth (about -1.4 … 1.4) → 0 … 1, near = 1 */
export const nearness = (depth: number) => Math.min(1, Math.max(0, (depth + 1.35) / 2.7));
