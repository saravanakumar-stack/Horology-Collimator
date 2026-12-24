import test from "node:test";
import assert from "node:assert/strict";
import {
  rpmToAngularVelocity,
  gearRatio,
  computeMeshedSpeed,
  computeGearInertia,
  applyAngularDamping,
  EscapementPhysics,
  pressureToSpeedFactor,
  gearsOverlap,
  clampDeltaTime
} from "../js/physics.js";

test("rpmToAngularVelocity converts 60 RPM to 2π rad/s", () => {
  assert.ok(Math.abs(rpmToAngularVelocity(60) - Math.PI * 2) < 1e-9);
});

test("gearRatio and computeMeshedSpeed compute meshed rotation", () => {
  assert.equal(gearRatio(20, 10), 2);
  assert.equal(gearRatio(0, 10), 0);
  assert.equal(computeMeshedSpeed(1, 20, 10), -2);
});

test("computeGearInertia computes solid and ring inertia", () => {
  assert.equal(computeGearInertia(2, 4, 0), 16);
  assert.equal(computeGearInertia(2, 4, 2), 20);
  assert.equal(computeGearInertia(-1, 4), 0);
});

test("applyAngularDamping decays speed over time", () => {
  const damped = applyAngularDamping(10, 1, 1);
  assert.ok(damped > 0 && damped < 10);
});

test("EscapementPhysics alternates direction on tick", () => {
  const esc = new EscapementPhysics(0.5, 0.1);
  assert.equal(esc.update(0.2).ticked, false);
  const tick1 = esc.update(0.35);
  assert.equal(tick1.ticked, true);
  assert.equal(tick1.direction, -1);
  assert.equal(esc.tickCount, 1);
  esc.reset();
  assert.equal(esc.tickCount, 0);
});

test("pressureToSpeedFactor maps pressure to speed range", () => {
  assert.equal(pressureToSpeedFactor(0, 60), 0.25);
  assert.equal(pressureToSpeedFactor(60, 60), 1);
});

test("gearsOverlap detects intersecting circles", () => {
  assert.equal(gearsOverlap({ x: 0, y: 0, radius: 10 }, { x: 15, y: 0, radius: 10 }), true);
  assert.equal(gearsOverlap({ x: 0, y: 0, radius: 10 }, { x: 25, y: 0, radius: 10 }), false);
});

test("clampDeltaTime handles negative, NaN, and oversized values", () => {
  assert.equal(clampDeltaTime(-1), 0);
  assert.equal(clampDeltaTime(NaN), 0);
  assert.equal(clampDeltaTime(0.5, 0.05), 0.05);
  assert.equal(clampDeltaTime(0.016, 0.05), 0.016);
});
