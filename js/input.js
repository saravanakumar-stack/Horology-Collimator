export class Input {
  constructor(canvas, logicalWidth = 1280, logicalHeight = 720) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new TypeError("A valid canvas element is required.");
    }

    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.pointer = {
      x: 0,
      y: 0,
      down: false,
      pressed: false,
      released: false,
      hover: false,
      inside: false,
      id: null,
      pointerType: null,
      primary: false
    };

    this.keys = new Map();
    this.pressedKeys = new Set();

    this.boundPointerDown = (event) => this.handlePointerDown(event);
    this.boundPointerMove = (event) => this.handlePointerMove(event);
    this.boundPointerUp = (event) => this.handlePointerUp(event);
    this.boundPointerCancel = (event) => this.handlePointerCancel(event);
    this.boundPointerLeave = () => this.handlePointerLeave();
    this.boundLostPointerCapture = (event) => this.handleLostPointerCapture(event);
    this.boundKeyDown = (event) => this.handleKeyDown(event);
    this.boundKeyUp = (event) => this.handleKeyUp(event);
    this.boundWindowBlur = () => this.reset();

    this.attach();
  }

  attach() {
    this.canvas.addEventListener("pointerdown", this.boundPointerDown);
    this.canvas.addEventListener("pointermove", this.boundPointerMove);
    this.canvas.addEventListener("pointerup", this.boundPointerUp);
    this.canvas.addEventListener("pointercancel", this.boundPointerCancel);
    this.canvas.addEventListener("pointerleave", this.boundPointerLeave);
    this.canvas.addEventListener("lostpointercapture", this.boundLostPointerCapture);
    window.addEventListener("keydown", this.boundKeyDown);
    window.addEventListener("keyup", this.boundKeyUp);
    window.addEventListener("blur", this.boundWindowBlur);
  }

  getPointerPosition(event) {
    const rect = this.canvas.getBoundingClientRect();

    if (rect.width <= 0 || rect.height <= 0) {
      return { x: 0, y: 0, inside: false };
    }

    const cssX = event.clientX - rect.left;
    const cssY = event.clientY - rect.top;
    const inside = cssX >= 0 && cssX <= rect.width && cssY >= 0 && cssY <= rect.height;

    return {
      x: Math.min(this.logicalWidth, Math.max(0, (cssX / rect.width) * this.logicalWidth)),
      y: Math.min(this.logicalHeight, Math.max(0, (cssY / rect.height) * this.logicalHeight)),
      inside
    };
  }

  handlePointerDown(event) {
    if (!event.isPrimary && this.pointer.id === null) {
      return;
    }

    const position = this.getPointerPosition(event);

    if (!position.inside) {
      return;
    }

    this.pointer.x = position.x;
    this.pointer.y = position.y;
    this.pointer.inside = true;
    this.pointer.hover = true;

    if (!this.pointer.down) {
      this.pointer.pressed = true;
    }

    this.pointer.down = true;
    this.pointer.id = event.pointerId;
    this.pointer.pointerType = event.pointerType || null;
    this.pointer.primary = event.isPrimary === true;

    if (typeof this.canvas.setPointerCapture === "function") {
      try {
        this.canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        // Pointer capture may be unavailable after a browser navigation gesture.
      }
    }

    event.preventDefault();
  }

  handlePointerMove(event) {
    if (this.pointer.id !== null && event.pointerId !== this.pointer.id) {
      return;
    }

    const position = this.getPointerPosition(event);
    this.pointer.x = position.x;
    this.pointer.y = position.y;
    this.pointer.inside = position.inside;
    this.pointer.hover = position.inside;

    if (position.inside) {
      event.preventDefault();
    }
  }

  handlePointerUp(event) {
    if (this.pointer.id !== null && event.pointerId !== this.pointer.id) {
      return;
    }

    const position = this.getPointerPosition(event);
    this.pointer.x = position.x;
    this.pointer.y = position.y;
    this.pointer.inside = position.inside;
    this.pointer.hover = position.inside;

    if (this.pointer.down) {
      this.pointer.released = true;
    }

    this.pointer.down = false;
    this.pointer.id = null;

    if (typeof this.canvas.hasPointerCapture === "function" &&
        this.canvas.hasPointerCapture(event.pointerId) &&
        typeof this.canvas.releasePointerCapture === "function") {
      this.canvas.releasePointerCapture(event.pointerId);
    }

    event.preventDefault();
  }

  handlePointerCancel(event) {
    if (this.pointer.id !== null && event.pointerId !== this.pointer.id) {
      return;
    }

    this.pointer.down = false;
    this.pointer.released = true;
    this.pointer.id = null;
    this.pointer.pointerType = null;
    this.pointer.primary = false;
  }

  handleLostPointerCapture(event) {
    if (this.pointer.id !== null && event.pointerId !== this.pointer.id) {
      return;
    }

    if (this.pointer.down) {
      this.pointer.released = true;
    }
    this.pointer.down = false;
    this.pointer.id = null;
    this.pointer.pointerType = null;
    this.pointer.primary = false;
  }

  handleKeyDown(event) {
    const code = event.code;

    if (code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD" || code === "Escape") {
      event.preventDefault();

      if (!this.keys.get(code)) {
        this.pressedKeys.add(code);
      }

      this.keys.set(code, true);
    }
  }

  handleKeyUp(event) {
    const code = event.code;

    if (code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD" || code === "Escape") {
      event.preventDefault();
      this.keys.set(code, false);
    }
  }

  isKeyDown(code) {
    const normalizedCode = this.normalizeCode(code);
    return this.keys.get(normalizedCode) === true;
  }

  wasKeyPressed(code) {
    const normalizedCode = this.normalizeCode(code);
    return this.pressedKeys.has(normalizedCode);
  }

  normalizeCode(code) {
    if (typeof code !== "string") {
      return code;
    }

    const normalized = code.toLowerCase();
    if (["w", "a", "s", "d"].includes(normalized)) {
      return `Key${normalized.toUpperCase()}`;
    }

    if (normalized === "escape" || normalized === "esc") {
      return "Escape";
    }

    return code;
  }

  isPointerDown() {
    return this.pointer.down;
  }

  wasPointerPressed() {
    return this.pointer.pressed;
  }

  wasPointerReleased() {
    return this.pointer.released;
  }

  isPointerHovering() {
    return this.pointer.hover;
  }

  isPointerInside() {
    return this.pointer.inside;
  }

  getPointer() {
    return this.pointer;
  }

  update() {
    this.pointer.pressed = false;
    this.pointer.released = false;
    this.pressedKeys.clear();
  }

  reset() {
    this.pointer.down = false;
    this.pointer.pressed = false;
    this.pointer.released = false;
    this.pointer.hover = false;
    this.pointer.inside = false;
    this.pointer.id = null;
    this.pointer.pointerType = null;
    this.pointer.primary = false;
    this.keys.clear();
    this.pressedKeys.clear();
  }

  destroy() {
    this.canvas.removeEventListener("pointerdown", this.boundPointerDown);
    this.canvas.removeEventListener("pointermove", this.boundPointerMove);
    this.canvas.removeEventListener("pointerup", this.boundPointerUp);
    this.canvas.removeEventListener("pointercancel", this.boundPointerCancel);
    this.canvas.removeEventListener("pointerleave", this.boundPointerLeave);
    this.canvas.removeEventListener("lostpointercapture", this.boundLostPointerCapture);
    this.canvas.removeEventListener("contextmenu", this.boundContextMenu);
    window.removeEventListener("keydown", this.boundKeyDown);
    window.removeEventListener("keyup", this.boundKeyUp);
    window.removeEventListener("blur", this.boundWindowBlur);
  }
}
