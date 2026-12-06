import { Renderer } from "./renderer.js";
import { PocketWatchBackground } from "./background.js";
import { GearAnimator } from "./gears.js";
import { Input } from "./input.js";
import { InteractionManager } from "./interaction.js";
import { StateManager } from "./state.js";
import { EntityManager } from "./entityManager.js";
import { BrassGearEntity, PressureValveEntity, MechanicalIndicatorEntity } from "./entity.js";
import { Puzzle } from "./puzzle.js";
import { AudioManager } from "./audio.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.background = new PocketWatchBackground(
      this.renderer.logicalWidth,
      this.renderer.logicalHeight
    );
    this.renderer.setBackground(this.background);
    this.gearAnimator = new GearAnimator();
    this.renderer.setGearAnimator(this.gearAnimator);
    this.input = new Input(
      canvas,
      this.renderer.logicalWidth,
      this.renderer.logicalHeight
    );
    this.entityManager = new EntityManager();
    this.entityManager.add(new BrassGearEntity());
    this.entityManager.add(new PressureValveEntity());
    this.entityManager.add(new MechanicalIndicatorEntity());
    this.puzzle = new Puzzle(
      this.entityManager.findById("brass-gear"),
      this.entityManager.findById("pressure-valve"),
      this.entityManager.findById("mechanical-indicator")
    );
    this.audio = new AudioManager();
    this.interaction = new InteractionManager(
      this.renderer.logicalWidth,
      this.renderer.logicalHeight,
      this.entityManager.entities,
      this.puzzle,
      this.audio
    );
    this.state = new StateManager();
    this.renderer.setStateManager(this.state);
    this.renderer.setPuzzle(this.puzzle);
    this.renderer.setAudioManager(this.audio);
    this.running = false;
    this.frameRequest = null;
    this.lastTimestamp = null;
    this.elapsedTime = 0;
    this.previousState = null;
    this.completionSoundPlayed = false;

    this.boundFrame = (timestamp) => this.frame(timestamp);
    this.boundHandleVisibility = () => this.handleVisibility();
  }

  initialize() {
    if (this.running) {
      return;
    }

    document.addEventListener("visibilitychange", this.boundHandleVisibility);
    this.running = true;
    this.lastTimestamp = null;
    this.frameRequest = window.requestAnimationFrame(this.boundFrame);
  }

  frame(timestamp) {
    if (!this.running) {
      return;
    }

    let deltaTime = 0;

    if (this.lastTimestamp !== null) {
      deltaTime = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    }

    this.lastTimestamp = timestamp;
    this.update(deltaTime);
    this.render();

    this.input.update();

    this.frameRequest = window.requestAnimationFrame(this.boundFrame);
  }

  update(deltaTime) {
    this.elapsedTime += deltaTime;
    this.gearAnimator.update(deltaTime);
    this.state.update(this.input);

    if (this.state.isPlaying()) {
      this.entityManager.update(deltaTime);
      this.puzzle.update(deltaTime);
      this.interaction.update(this.input);
      this.handleHudControls();

      if (this.puzzle.completed && !this.completionSoundPlayed) {
        this.completionSoundPlayed = true;
        this.audio.play("activate");
        this.audio.play("completion");
      }
    }

    if (this.previousState !== this.state.getState()) {
      if (this.state.isPlaying()) {
        this.audio.resume();
        this.audio.startMusic();
      } else if (this.state.isPaused()) {
        this.audio.pause();
      }
      this.previousState = this.state.getState();
    }
  }

  handleHudControls() {
    if (!this.input.wasPointerPressed()) {
      return;
    }

    const pointer = this.input.getPointer();
    if (pointer.x >= 1088 && pointer.x <= 1140 && pointer.y >= 38 && pointer.y <= 82) {
      this.audio.setMusicEnabled(!this.audio.musicEnabled);
    } else if (pointer.x >= 1148 && pointer.x <= 1200 && pointer.y >= 38 && pointer.y <= 82) {
      this.audio.setEffectsEnabled(!this.audio.effectsEnabled);
    } else if (pointer.x >= 1040 && pointer.x <= 1080 && pointer.y >= 38 && pointer.y <= 82) {
      this.puzzle.reset();
      this.completionSoundPlayed = false;
    } else if (pointer.x >= 1208 && pointer.x <= 1248 && pointer.y >= 38 && pointer.y <= 82) {
      this.state.transition("PAUSED");
    }
  }

  render() {
    this.renderer.clear();
    this.renderer.renderBackground();
    this.renderer.renderGearAnimations();

    if (this.state.isPlaying()) {
      this.renderer.renderEntities(this.entityManager);
      this.renderer.renderInteractions();
      this.renderer.renderPuzzle(this.puzzle);
    }

    this.renderer.renderState();
  }

  handleVisibility() {
    if (document.hidden) {
      if (this.frameRequest !== null) {
        window.cancelAnimationFrame(this.frameRequest);
        this.frameRequest = null;
      }

      this.running = false;
      this.lastTimestamp = null;
      return;
    }

    this.initialize();
  }

  destroy() {
    if (this.frameRequest !== null) {
      window.cancelAnimationFrame(this.frameRequest);
      this.frameRequest = null;
    }

    this.running = false;
    document.removeEventListener("visibilitychange", this.boundHandleVisibility);
    this.gearAnimator.destroy();
    this.input.destroy();
    this.interaction.destroy();
    this.entityManager.destroy();
    this.state.destroy();
    this.puzzle.destroy();
    this.audio.destroy();
    this.renderer.destroy();
  }
}
