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
import { LevelManager } from "./levels.js";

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
    this.levelManager = new LevelManager();
    this.audio = new AudioManager();
    this.loadLevel(this.levelManager.getCurrentLevel());

    this.interaction = new InteractionManager(
      this.renderer.logicalWidth,
      this.renderer.logicalHeight,
      this.entityManager.entities,
      this.puzzle,
      this.audio
    );
    this.state = new StateManager(undefined, canvas);
    this.state.setLevelManager(this.levelManager);
    this.renderer.setStateManager(this.state);
    this.renderer.setPuzzle(this.puzzle);
    this.renderer.setAudioManager(this.audio);
    this.running = false;
    this.frameRequest = null;
    this.lastTimestamp = null;
    this.elapsedTime = 0;
    this.previousState = null;
    this.completionSoundPlayed = false;
    this.levelCompletionRecorded = false;

    this.mobileControls = Array.from(document.querySelectorAll("[data-mobile-action]"));
    this.boundMobileControl = (event) => this.handleMobileControl(event);
    for (const button of this.mobileControls) {
      button.addEventListener("click", this.boundMobileControl);
    }

    this.boundFrame = (timestamp) => this.frame(timestamp);
    this.boundHandleVisibility = () => this.handleVisibility();
  }

  loadLevel(levelConfig) {
    this.entityManager.clear();

    for (const gearConfig of levelConfig.gears) {
      this.entityManager.add(new BrassGearEntity({
        id: gearConfig.id,
        x: gearConfig.x,
        y: gearConfig.y,
        radius: gearConfig.radius,
        rotation: 0.08
      }));
    }

    this.entityManager.add(new PressureValveEntity({
      id: "pressure-valve",
      x: levelConfig.valve.x,
      y: levelConfig.valve.y,
      radius: levelConfig.valve.radius
    }));
    this.entityManager.add(new MechanicalIndicatorEntity({
      id: "mechanical-indicator",
      x: levelConfig.indicator.x,
      y: levelConfig.indicator.y
    }));

    const gears = this.entityManager.entities.filter((entity) => entity.type === "gear");
    const valve = this.entityManager.findById("pressure-valve");
    const indicator = this.entityManager.findById("mechanical-indicator");

    if (this.puzzle) {
      this.puzzle.destroy();
    }

    this.puzzle = new Puzzle(gears, valve, indicator, levelConfig);

    if (this.interaction) {
      this.interaction.objects = this.entityManager.entities;
      this.interaction.puzzle = this.puzzle;
    }

    this.completionSoundPlayed = false;
    this.levelCompletionRecorded = false;

    if (this.renderer) {
      this.renderer.setPuzzle(this.puzzle);
      this.renderer.setLevelManager(this.levelManager);
    }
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

    const frame = document.querySelector(".canvas-frame");
    if (frame) {
      frame.classList.toggle("mobile-controls-active", this.state.isPlaying());
    }

    if (this.state.pendingLevelRequest !== null) {
      if (this.levelManager.selectLevel(this.state.pendingLevelRequest)) {
        this.loadLevel(this.levelManager.getCurrentLevel());
      }
      this.state.pendingLevelRequest = null;
    }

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

      if (this.puzzle.completed && !this.levelCompletionRecorded) {
        this.levelCompletionRecorded = true;
        this.levelManager.completeCurrentLevel();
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

    if (this.puzzle.completed) {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
      const rect = this.canvas.getBoundingClientRect();
      const scaleY = rect.height / 720;
      const completionHeight = coarse ? Math.max(58, 44 / scaleY) : 58;

      const nextY = coarse ? 270 : 520;
      const retryY = coarse ? 430 : 590;
      const selectionY = coarse ? 590 : 660;

      if (pointer.x >= 480 && pointer.x <= 800 && pointer.y >= nextY - completionHeight / 2 && pointer.y <= nextY + completionHeight / 2) {
        if (this.levelManager.nextLevel()) {
          this.loadLevel(this.levelManager.getCurrentLevel());
          this.completionSoundPlayed = false;
          this.levelCompletionRecorded = false;
        }
        return;
      }
      if (pointer.x >= 480 && pointer.x <= 800 && pointer.y >= retryY - completionHeight / 2 && pointer.y <= retryY + completionHeight / 2) {
        this.puzzle.reset();
        this.completionSoundPlayed = false;
        this.levelCompletionRecorded = false;
        return;
      }
      if (pointer.x >= 480 && pointer.x <= 800 && pointer.y >= selectionY - completionHeight / 2 && pointer.y <= selectionY + completionHeight / 2) {
        this.state.transition("MENU");
        this.state.setMenuView("levels");
        return;
      }
    }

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
    for (const button of this.mobileControls) {
      button.removeEventListener("click", this.boundMobileControl);
    }
    this.gearAnimator.destroy();
    this.input.destroy();
    this.interaction.destroy();
    this.entityManager.destroy();
    this.state.destroy();
    this.puzzle.destroy();
    this.audio.destroy();
    this.renderer.destroy();
  }

  handleMobileControl(event) {
    event.preventDefault();
    const action = event.currentTarget.dataset.mobileAction;

    if (action === "restart") {
      this.puzzle.reset();
      this.completionSoundPlayed = false;
      this.levelCompletionRecorded = false;
    } else if (action === "pause") {
      if (this.state.isPlaying()) {
        this.state.transition("PAUSED");
      } else if (this.state.isPaused()) {
        this.state.transition("PLAYING");
      }
    } else if (action === "music") {
      this.audio.setMusicEnabled(!this.audio.musicEnabled);
    } else if (action === "effects") {
      this.audio.setEffectsEnabled(!this.audio.effectsEnabled);
    } else if (action === "pressure-minus" && this.state.isPlaying()) {
      this.puzzle.adjustPressure(-1);
      this.audio.play("valve");
    } else if (action === "pressure-plus" && this.state.isPlaying()) {
      this.puzzle.adjustPressure(1);
      this.audio.play("valve");
    }
  }
}
