import assert from "node:assert/strict";
import test from "node:test";
import { makeSelection } from "../src/lib/image-selection.ts";

test("tap selection stays within the image even at the edges", () => {
  for (const point of [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 0.5, y: 0.5 }]) {
    const selection = makeSelection(point, point);
    assert.ok(selection.x >= 0 && selection.y >= 0);
    assert.ok(selection.x + selection.width <= 1 && selection.y + selection.height <= 1);
    assert.equal(selection.width, 0.35);
  }
});
test("drag selection handles reverse direction and clamped pointer coordinates", () => {
  assert.deepEqual(makeSelection({ x: 0.8, y: 0.9 }, { x: 0.2, y: 0.3 }), { x: 0.2, y: 0.3, width: 0.6000000000000001, height: 0.6000000000000001 });
  assert.deepEqual(makeSelection({ x: -1, y: -1 }, { x: 2, y: 2 }), { x: 0, y: 0, width: 1, height: 1 });
});
