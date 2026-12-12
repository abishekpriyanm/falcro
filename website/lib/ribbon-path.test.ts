import assert from "node:assert/strict";
import { test } from "node:test";
import { lengthAtY, ribbonPath } from "./ribbon-path.ts";

test("no line without two points", () => {
  assert.equal(ribbonPath([]), "");
  assert.equal(ribbonPath([{ x: 1, y: 2 }]), "");
});

test("straight down is a straight line", () => {
  assert.equal(ribbonPath([{ x: 10, y: 0 }, { x: 10, y: 50 }]), "M 10 0 L 10 50");
});

test("a sideways move curves inside the gap", () => {
  assert.equal(ribbonPath([{ x: 0, y: 0 }, { x: 100, y: 80 }]), "M 0 0 C 0 40, 100 40, 100 80");
});

test("many points make one unbroken line", () => {
  const d = ribbonPath([{ x: 0, y: 0 }, { x: 100, y: 80 }, { x: 100, y: 200 }, { x: 0, y: 260 }]);
  assert.equal(d.match(/M/g)?.length, 1);
  assert.ok(d.endsWith("0 260"));
});

test("the shown length follows the reader and stays in range", () => {
  const s = [{ y: 0, length: 0 }, { y: 100, length: 100 }, { y: 100, length: 300 }, { y: 200, length: 400 }];
  assert.equal(lengthAtY([], 50), 0);
  assert.equal(lengthAtY(s, -20), 0);
  assert.equal(lengthAtY(s, 50), 50);
  assert.equal(lengthAtY(s, 150), 350);
  assert.equal(lengthAtY(s, 999), 400);
});
