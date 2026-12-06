import { Renderer } from "./renderer.js";
import { PocketWatchBackground } from "./background.js";
import { GearAnimator } from "./gears.js";
import { Input } from "./input.js";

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
    this.running = false;
    this.frameRequest = null;
    this.lastTimestamp = null;
    this.elapsedTime = 0;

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
  }

  render() {
    this.renderer.clear();
    this.renderer.renderBackground();
    this.renderer.renderGearAnimations();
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
    this.renderer.destroy();
  }
}
