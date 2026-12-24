import test from "node:test";
import assert from "node:assert/strict";
import { Puzzle } from "../js/puzzle.js";

function createTestPuzzle() {
  const gear = { id: "gear-1", x: 100, y: 100, rotation: 0, placed: false, selected: false, hovered: false };
  const valve = { id: "pressure-valve", x: 200, y: 200, rotation: 0 };
  const indicator = { id: "mechanical-indicator", x: 300, y: 200, rotation: 0, status: "inactive" };
  const level = {
    id: 1,
    name: "Test Level",
    initialPressure: 20,
    targetPressure: 30,
    parMoves: 5,
    parTime: 30,
    sequence: false,
    gears: [{ id: "gear-1", x: 100, y: 100, socket: { x: 400, y: 200, radius: 50 }, radius: 40 }],
    valve: { x: 200, y: 200, radius: 40 }
  };
  return { puzzle: new Puzzle([gear], valve, indicator, level), gear, valve, indicator };
}

test("Puzzle tracks moves, timer, errors, and streak", () => {
  const { puzzle, gear } = createTestPuzzle();
  puzzle.update(2.5);
  assert.equal(puzzle.elapsedTime, 2.5);

  gear.x = 0;
  gear.y = 0;
  assert.equal(puzzle.tryPlaceGear(gear), "invalid");
  assert.equal(puzzle.errors, 1);
  assert.equal(puzzle.streak, 0);

  gear.x = 400;
  gear.y = 200;
  assert.equal(puzzle.tryPlaceGear(gear), "placed");
  assert.equal(puzzle.moves, 1);
  assert.equal(puzzle.streak, 1);
  assert.equal(puzzle.bestStreak, 1);

  assert.equal(puzzle.getHint(), "Increase pressure to 30%.");
  assert.equal(puzzle.adjustPressure(1), "adjusted");
  assert.equal(puzzle.adjustPressure(1), "adjusted");
  assert.equal(puzzle.completed, true);
  assert.equal(puzzle.getStarRating(), 2);

  const summary = puzzle.getSummary();
  assert.equal(summary.completed, true);
  assert.equal(summary.moves, 3);
  assert.equal(summary.errors, 1);

  puzzle.reset();
  assert.equal(puzzle.moves, 0);
  assert.equal(puzzle.errors, 0);
  assert.equal(puzzle.elapsedTime, 0);
  assert.equal(puzzle.completed, false);
});
