import assert from "node:assert/strict";
import test from "node:test";
import { selectFocusedObject, focusBounds, restoreCropBox } from "../src/lib/object-focus.ts";
import { describeDetections } from "../src/lib/object-labels.ts";

test("ignores the holder and selects a central handheld object over a large background", () => {
  const phone = { class: "cell phone", score: 0.78, bbox: [45, 35, 10, 25] };
  assert.equal(selectFocusedObject([
    { class: "person", score: 0.99, bbox: [10, 0, 80, 100] },
    { class: "chair", score: 0.95, bbox: [0, 0, 100, 100] }, phone,
  ], 100, 100), phone);
  assert.equal(describeDetections([{ class: "person", score: 0.99 }]).objects.length, 0);
});
test("does not substitute an off-centre object when only a person is centered", () => {
  assert.equal(selectFocusedObject([{ class: "person", score: 0.99, bbox: [10, 0, 80, 100] }, { class: "cup", score: 0.9, bbox: [0, 0, 10, 10] }], 100, 100), undefined);
});
test("clamps sharp-image regions to the image bounds", () => {
  assert.deepEqual(focusBounds([-10, -5, 50, 25], 100, 100), [0, 0, 40, 20]);
  assert.deepEqual(focusBounds([90, 90, 50, 50], 100, 100), [90, 90, 10, 10]);
});

test("rejects the weak handbag classification shown in the reported remote scan", () => {
  assert.equal(selectFocusedObject([{ class: "handbag", score: 0.6, bbox: [30, 35, 40, 20] }], 100, 100), undefined);
});

test("restores upright and rotated crop detections to original image coordinates", () => {
  const crop = { x: 10, y: 20, width: 100, height: 80 };
  assert.deepEqual(restoreCropBox([20, 30, 40, 10], 0, crop), [30, 50, 40, 10]);
  assert.deepEqual(restoreCropBox([40, 20, 10, 40], 90, crop), [30, 50, 40, 10]);
  assert.deepEqual(restoreCropBox([30, 40, 10, 40], 270, crop), [30, 50, 40, 10]);
});
