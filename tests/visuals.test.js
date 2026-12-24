import test from "node:test";
import assert from "node:assert/strict";
import { lerp, easeOutCubic, easeInOutQuad } from "../js/tween.js";
import { ParticleSystem } from "../js/particles.js";
import { CameraEffects } from "../js/effects.js";

test("tween utilities interpolate and clamp cleanly", () => {
  assert.equal(lerp(0, 10, 0.5), 5);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeInOutQuad(0.5), 0.5);
});

test("ParticleSystem emits, updates, and resets particles", () => {
  const ps = new ParticleSystem(20);
  ps.emitSparks(100, 100, 10);
  assert.equal(ps.particles.length, 10);
  ps.emitSteam(100, 100, 5);
  assert.equal(ps.particles.length, 15);
  ps.update(0.5);
  assert.equal(ps.particles.length, 5);
  ps.reset();
  assert.equal(ps.particles.length, 0);
});

test("CameraEffects triggers and decays shake", () => {
  const fx = new CameraEffects();
  fx.triggerShake(5, 0.2);
  fx.update(0.05);
  assert.ok(fx.shakeDuration > 0);
  fx.update(0.2);
  assert.equal(fx.offsetX, 0);
  assert.equal(fx.offsetY, 0);
});
