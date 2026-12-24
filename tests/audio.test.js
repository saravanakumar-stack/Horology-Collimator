import test from "node:test";
import assert from "node:assert/strict";
import { AudioManager } from "../js/audio.js";

test("AudioManager operates safely in headless mode and tracks mute state", () => {
  const audio = new AudioManager();
  assert.equal(audio.ensureContext(), false);
  assert.equal(audio.isMuted(), false);

  audio.setVolume(1.5);
  assert.equal(audio.volume, 1);
  audio.setVolume(-0.2);
  assert.equal(audio.volume, 0);

  audio.play("escapementTick");
  audio.play("hint");

  audio.muteAll();
  assert.equal(audio.isMuted(), true);
  assert.deepEqual(audio.getAudioState(), {
    musicEnabled: false,
    effectsEnabled: false,
    volume: 0,
    muted: true
  });
});
