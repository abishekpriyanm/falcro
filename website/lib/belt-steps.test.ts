import assert from "node:assert/strict";
import { test } from "node:test";
import { mobileBeltPosition, nextStop } from "./belt-steps.ts";

const stops = [1000, 1600, 2200];

test("a move goes to the very next project", () => {
  assert.equal(nextStop(stops, 1000, 1), 1);
  assert.equal(nextStop(stops, 1600, 1), 2);
  assert.equal(nextStop(stops, 2200, -1), 1);
  assert.equal(nextStop(stops, 1600, -1), 0);
});

test("from between two projects it finishes the move", () => {
  assert.equal(nextStop(stops, 1300, 1), 1);
  assert.equal(nextStop(stops, 1300, -1), 0);
});

test("the page scrolls on past the ends", () => {
  assert.equal(nextStop(stops, 2200, 1), -1);
  assert.equal(nextStop(stops, 1000, -1), -1);
  assert.equal(nextStop(stops, 1003, -1), -1);
});

test("mobile cards track one stable viewport per step and stop at both ends", () => {
  const position = (top: number) => mobileBeltPosition({ top, height: 3200 }, 4);
  assert.equal(position(80), 0);
  assert.equal(position(-400), 0.5);
  assert.equal(position(-800), 1);
  assert.equal(position(-2800), 3);
});
