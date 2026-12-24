# Architecture

Horology Collimator uses a modular ES module structure with no build step:

- `js/main.js` — Application entry point
- `js/game.js` — Game loop, state transitions, level loading, and HUD actions
- `js/puzzle.js` — Core puzzle rules, move/timer/error/streak tracking, hints, and star ratings
- `js/levels.js` — Five-level definitions, metadata, schema validator, and `LevelManager`
- `js/physics.js` — Gear ratio, inertia, damping, overlap, and `EscapementPhysics` helpers
- `js/particles.js` — `ParticleSystem` for brass sparks and steam puffs
- `js/effects.js` — `CameraEffects` micro-shake helper
- `js/tween.js` — Interpolation and easing functions
- `js/audio.js` — Procedural Web Audio music and SFX (`AudioManager`)
- `js/input.js` & `js/interaction.js` — Pointer, touch, and keyboard input handling
- `js/renderer.js`, `js/background.js`, `js/gears.js` — Canvas rendering layers
- `js/utils.js` — Shared math and HUD formatting helpers
- `tests/` — Node built-in unit tests (`node --test`)
