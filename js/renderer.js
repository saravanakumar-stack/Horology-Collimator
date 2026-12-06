export class Renderer {
  constructor(canvas, logicalWidth = 1280, logicalHeight = 720) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new TypeError("A valid canvas element is required.");
    }

    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });

    if (!this.context) {
      throw new Error("Unable to initialize the Canvas 2D context.");
    }

    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.pixelRatio = 0;
    this.background = null;
    this.gearAnimator = null;
    this.boundHandleResize = () => this.resize();

    window.addEventListener("resize", this.boundHandleResize);
    this.resize();
  }

  setBackground(background) {
    this.background = background;
  }

  setGearAnimator(gearAnimator) {
    this.gearAnimator = gearAnimator;
  }

  resize() {
    const rawPixelRatio = window.devicePixelRatio || 1;
    const pixelRatio = Math.min(3, Math.max(1, rawPixelRatio));
    const backingWidth = Math.round(this.logicalWidth * pixelRatio);
    const backingHeight = Math.round(this.logicalHeight * pixelRatio);

    if (
      this.pixelRatio === pixelRatio
      && this.canvas.width === backingWidth
      && this.canvas.height === backingHeight
    ) {
      return;
    }

    this.pixelRatio = pixelRatio;
    this.canvas.width = backingWidth;
    this.canvas.height = backingHeight;

    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    this.context.imageSmoothingEnabled = true;
    this.clear();
  }

  clear() {
    this.context.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  renderBackground() {
    if (this.background) {
      this.background.render(this.context);
    }
  }

  renderGearAnimations() {
    if (this.gearAnimator) {
      this.gearAnimator.render(this.context);
    }
  }

  destroy() {
    window.removeEventListener("resize", this.boundHandleResize);
  }
}
