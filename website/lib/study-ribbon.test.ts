import assert from "node:assert/strict";
import { test } from "node:test";
import { ribbon } from "./study-ribbon.ts";

test("both ribbon resolutions close across the half twist in hero and portfolio poses", () => {
  for (const segments of [96, 176]) {
    const { mesh, shape } = ribbon(segments);
    const { index, attributes } = mesh.geometry;
    for (const spread of [0, .5, 1]) {
      shape(.92 + spread * 1.8, spread);
      assert.ok(attributes.normal.array.every(Number.isFinite));
      const points = attributes.position;
      for (let i = 0; i < index!.count; i += 6) {
        const a = index!.getX(i), b = index!.getX(i + 1);
        // The first edge of each quad follows the loop, including the join.
        const distance = Math.hypot(points.getX(a) - points.getX(b), points.getY(a) - points.getY(b), points.getZ(a) - points.getZ(b));
        assert.ok(distance < .2, "a triangle stretches across the seam");
      }
    }
  }
});
