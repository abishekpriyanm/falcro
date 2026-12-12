import assert from "node:assert/strict";
import { test } from "node:test";
import { isSettled, lengthAtY, orderPath, ribbonSamples, strandOutline } from "./ribbon-path.ts";

test("the shown length follows the reader and stays in range", () => {
  const s = [{ y: 0, length: 0 }, { y: 100, length: 100 }, { y: 100, length: 300 }, { y: 200, length: 400 }];
  assert.equal(lengthAtY([], 50), 0);
  assert.equal(lengthAtY(s, -20), 0);
  assert.equal(lengthAtY(s, 50), 50);
  assert.equal(lengthAtY(s, 150), 350);
  assert.equal(lengthAtY(s, 999), 400);
});

const route = [{ x: 600, y: 0 }, { x: 10, y: 110 }, { x: 10, y: 900 }, { x: 600, y: 980 }, { x: 600, y: 1700 }];

test("the ribbon has no samples without two points", () => {
  assert.deepEqual(ribbonSamples([]), []);
  assert.deepEqual(ribbonSamples([{ x: 1, y: 2 }]), []);
});

test("the ribbon starts and ends on its points and never climbs", () => {
  const s = ribbonSamples(route);
  assert.deepEqual([s[0].x, s[0].y], [600, 0]);
  assert.deepEqual([Math.round(s[s.length - 1].x), Math.round(s[s.length - 1].y)], [600, 1700]);
  for (let i = 1; i < s.length; i++) {
    assert.ok(s[i].y >= s[i - 1].y - 1e-6);
    assert.ok(s[i].length > s[i - 1].length);
  }
});

test("the strands swap sides in a turn, one over the other", () => {
  const s = ribbonSamples([{ x: 600, y: 0 }, { x: 10, y: 110 }, { x: 10, y: 300 }]);
  const side = (i: number) => Math.sign((s[i].strands[0].x - s[i].x) * s[i].nx + (s[i].strands[0].y - s[i].y) * s[i].ny);
  const before = s.findIndex((p) => p.length > 60);
  const after = s.findIndex((p) => p.y > 130);
  assert.equal(side(before), -side(after));
  const between = s.slice(before, after).map(({ strands: [a, b] }) => ({ gap: Math.hypot(a.x - b.x, a.y - b.y), thin: Math.min(a.half, b.half) }));
  const cross = between.reduce((best, p) => (p.gap < best.gap ? p : best));
  assert.ok(cross.gap < 1 && cross.thin < 0.1);
});

test("a straight margin stays within 8px of its middle", () => {
  for (const p of ribbonSamples([{ x: 10, y: 0 }, { x: 10, y: 1400 }]))
    for (const st of p.strands) assert.ok(Math.abs(st.x - 10) + st.half < 8);
});

test("a sideways move stays inside the gap between its two marks", () => {
  for (const p of ribbonSamples([{ x: 0, y: 0 }, { x: 600, y: 80 }]))
    for (const st of p.strands) assert.ok(st.y - st.half > -2 && st.y + st.half < 82);
});

test("the bright strand keeps its brightness round every corner", () => {
  const s = ribbonSamples(route);
  for (let i = 1; i < s.length; i++) assert.ok(Math.abs(s[i].strands[0].lit - s[i - 1].strands[0].lit) < 0.2);
});

test("points on top of each other do not break the ribbon", () => {
  const s = ribbonSamples([{ x: 10, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 50 }]);
  assert.ok(s.length > 2 && s.every((p) => Number.isFinite(p.strands[0].x + p.strands[0].half)));
});

test("an outline grows with the line and then settles", () => {
  const s = ribbonSamples(route);
  assert.equal(strandOutline(s, 0, 0, 30, 0), "");
  const part = strandOutline(s, 0, 0, 30, s[12].length);
  const full = strandOutline(s, 0, 0, 30, Infinity);
  assert.ok(part.length > 0 && part.length < full.length);
  assert.equal(isSettled(s, 30, s[30].length), false);
  assert.equal(isSettled(s, 30, s[30].length + 40), true);
});

test("the order goes out to the line, along it, and in again", () => {
  assert.equal(orderPath({ x: 300, y: 500 }, 400, { x: 520, y: 200 }), "M 300 500 L 378 500 Q 400 500 400 478 L 400 222 Q 400 200 422 200 L 520 200");
  assert.ok(!orderPath({ x: 10, y: 0 }, 10, { x: 10, y: 0 }).includes("NaN"));
});
