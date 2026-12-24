import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, LevelManager, validateLevelConfig } from "../js/levels.js";

test("all 5 levels pass schema validation", () => {
  assert.equal(LEVELS.length, 5);
  for (const level of LEVELS) {
    assert.equal(validateLevelConfig(level), true, `Level ${level.id} should be valid`);
    assert.equal(typeof level.description, "string");
    assert.equal(typeof level.difficulty, "string");
    assert.equal(typeof level.hint, "string");
    assert.ok(level.parMoves > 0);
    assert.ok(level.parTime > 0);
  }
});

test("validateLevelConfig rejects invalid configs", () => {
  assert.equal(validateLevelConfig(null), false);
  assert.equal(validateLevelConfig({ id: 1, name: "Bad", gears: [] }), false);
});

test("LevelManager tracks unlocks, progress, and resets cleanly", () => {
  const manager = new LevelManager();
  assert.equal(manager.isUnlocked(0), true);
  assert.equal(manager.isUnlocked(1), false);
  assert.equal(manager.getProgressPercentage(), 20);
  manager.completeCurrentLevel();
  assert.equal(manager.isUnlocked(1), true);
  assert.equal(manager.getProgressPercentage(), 40);
  manager.resetProgress();
  assert.equal(manager.isUnlocked(1), false);
  assert.equal(manager.currentLevelIndex, 0);
});
