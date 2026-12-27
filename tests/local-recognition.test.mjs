import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { objectLabels, describeDetections } from "../src/lib/object-labels.ts";

const require = createRequire(import.meta.url);
const { CLASSES } = require("@tensorflow-models/coco-ssd/dist/classes.js");

test("all model categories have Sinhala and Tamil translations", () => {
  assert.equal(Object.keys(CLASSES).length, 80);
  for (const { displayName } of Object.values(CLASSES)) {
    const labels = objectLabels[displayName];
    assert.ok(labels, `Missing translation: ${displayName}`);
    assert.match(labels[0], /[\u0D80-\u0DFF]/);
    assert.match(labels[1], /[\u0B80-\u0BFF]/);
  }
});

test("phone output stays generic and does not invent a brand", () => {
  const result = describeDetections([{ class: "cell phone", score: 0.9 }]);
  assert.equal(result.objects[0].english, "Mobile phone");
  assert.match(result.objects[0].description, /cannot determine/);
  assert.equal(result.objects[0].sinhala, "ජංගම දුරකථනය");
});

test("filters unknown, weak and invalid detections; preserves separate instances", () => {
  const result = describeDetections([{ class: "alien", score: 0.99 }, { class: "cup", score: NaN }, { class: "cup", score: 0.49 }, { class: "cup", score: 0.7 }, { class: "cup", score: 0.8 }]);
  assert.equal(result.objects.length, 2);
  assert.equal(result.objects[0].certainty, "medium");
  assert.match(describeDetections([]).note, /cannot recognize everything/);
  assert.equal(describeDetections(Array(12).fill({ class: "cup", score: 0.9 })).objects.length, 8);
});
