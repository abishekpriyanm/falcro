import assert from "node:assert/strict";
import { test } from "node:test";
import { nextStop } from "./belt-steps.ts";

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
