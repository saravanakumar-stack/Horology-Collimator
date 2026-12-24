/**
 * Provides subtle camera shake feedback for mechanical impacts and completion.
 */
export class CameraEffects {
  constructor() {
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.time = 0;
  }

  triggerShake(intensity = 4, duration = 0.2) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  update(deltaTime) {
    if (deltaTime <= 0) {
      return;
    }
    this.time += deltaTime;
    if (this.shakeDuration > 0) {
      this.shakeDuration = Math.max(0, this.shakeDuration - deltaTime);
      const decay = this.shakeDuration > 0 ? this.shakeIntensity : 0;
      this.offsetX = Math.sin(this.time * 52) * decay;
      this.offsetY = Math.cos(this.time * 47) * decay * 0.7;
      if (this.shakeDuration === 0) {
        this.shakeIntensity = 0;
        this.offsetX = 0;
        this.offsetY = 0;
      }
    }
  }

  reset() {
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.offsetX = 0;
    this.offsetY = 0;
  }
}
