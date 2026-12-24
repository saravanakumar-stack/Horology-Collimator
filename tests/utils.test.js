import test from "node:test";
import assert from "node:assert/strict";
import { clamp, distance } from "../js/utils.js";

test("clamp keeps values inside bounds", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(15, 0, 10), 10);
});

test("distance computes Euclidean distance", () => {
  assert.equal(distance(0, 0, 3, 4), 5);
  assert.equal(distance(2, 2, 2, 2), 0);
});
