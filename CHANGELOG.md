# Changelog

## Unreleased (since `2d56d17`)
- Added `package.json` and `node --test` unit test suite (`tests/`).
- Added shared utilities (`js/utils.js`): `clamp`, `distance`, `formatTime`, `formatPressure`.
- Added core puzzle tracking (`js/puzzle.js`): moves, timer, errors, streak, `getHint()`, `getStarRating()`, `getSummary()`.
- Added gear and escapement physics module (`js/physics.js`).
- Added animation/visual helpers: `js/tween.js`, `js/particles.js`, `js/effects.js`.
- Enriched all 5 levels with descriptions, difficulties, par targets, hints, validation, and progress helpers (`js/levels.js`).
- Enhanced `AudioManager` (`js/audio.js`) with headless safety, `muteAll()`, `isMuted()`, `getAudioState()`, `escapementTick`, and `hint` SFX.
- Fixed dangling `boundContextMenu` cleanup in `Input.destroy()` and valve null-safety in `Puzzle.adjustPressure()`.
- Added `README.md`, `ARCHITECTURE.md`, `LEVEL_DESIGN.md`, `CONTRIBUTING.md`, and `CHANGELOG.md`.
