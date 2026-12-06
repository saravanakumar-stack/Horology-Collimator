export class TestObject {
  constructor(config) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.width = config.width;
    this.height = config.height;
    this.radius = config.radius;
    this.rotation = config.rotation || 0;
    this.selected = false;
    this.hovered = false;
  }

  contains(x, y) {
    if (this.type === "gear" || this.type === "valve") {
      const dx = x - this.x;
      const dy = y - this.y;
      return dx * dx + dy * dy <= this.radius * this.radius;
    }

    return x >= this.x - this.width / 2
      && x <= this.x + this.width / 2
      && y >= this.y - this.height / 2
      && y <= this.y + this.height / 2;
  }

  clamp(width, height) {
    const halfWidth = this.type === "escapement" ? this.width / 2 : this.radius;
    const halfHeight = this.type === "escapement" ? this.height / 2 : this.radius;

    this.x = Math.min(width - halfWidth, Math.max(halfWidth, this.x));
    this.y = Math.min(height - halfHeight, Math.max(halfHeight, this.y));
  }
}

export class InteractionManager {
  constructor(logicalWidth = 1280, logicalHeight = 720, entities = null, puzzle = null, audio = null) {
    this.width = logicalWidth;
    this.height = logicalHeight;
    this.objects = entities || [];
    this.puzzle = puzzle;
    this.audio = audio;

    this.hoveredObject = null;
    this.selectedObject = null;
    this.draggedObject = null;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
  }

  update(input) {
    const pointer = input.getPointer();
    this.pointerType = pointer.pointerType;

    if (input.wasKeyPressed("Escape") && this.selectedObject) {
      this.selectedObject.selected = false;
      this.selectedObject = null;
      this.draggedObject = null;
    }

    if (input.wasPointerPressed()) {
      const hit = this.findTopmostObject(pointer.x, pointer.y);

      if (hit) {
        if (this.selectedObject && this.selectedObject !== hit) {
          this.selectedObject.selected = false;
        }

        this.selectedObject = hit;
        hit.selected = true;
        if (this.audio) {
          this.audio.play("select");
        }

        if (hit.type === "valve") {
          this.draggedObject = null;
          if (this.puzzle) {
            const result = this.puzzle.adjustPressure(pointer.x >= hit.x ? 1 : -1);
            if (this.audio) {
              this.audio.play(result === "invalid" ? "invalid" : "valve");
            }
          }
        } else {
          this.draggedObject = hit;
          this.dragOffsetX = pointer.x - hit.x;
          this.dragOffsetY = pointer.y - hit.y;
        }

        const currentIndex = this.objects.indexOf(hit);
        if (currentIndex !== -1 && currentIndex !== this.objects.length - 1) {
          this.objects.splice(currentIndex, 1);
          this.objects.push(hit);
        }
      } else {
        if (this.selectedObject) {
          this.selectedObject.selected = false;
        }
        this.selectedObject = null;
        this.draggedObject = null;
      }
    }

    if (this.draggedObject && input.isPointerDown()) {
      this.draggedObject.x = pointer.x - this.dragOffsetX;
      this.draggedObject.y = pointer.y - this.dragOffsetY;
      this.draggedObject.clamp(this.width, this.height);
    }

    if (input.wasPointerReleased()) {
      if (this.draggedObject && this.puzzle && this.draggedObject.type === "gear") {
        const result = this.puzzle.tryPlaceGear(this.draggedObject);
        if (this.audio) {
          this.audio.play(result === "invalid" ? "invalid" : (result === "placed" ? "placed" : "completion"));
        }
      }
      this.draggedObject = null;
    }

    const hovered = pointer.hover
      ? this.findTopmostObject(pointer.x, pointer.y)
      : null;

    if (this.hoveredObject && this.hoveredObject !== hovered) {
      this.hoveredObject.hovered = false;
    }

    this.hoveredObject = hovered;

    if (hovered) {
      hovered.hovered = true;
    }

    if (!input.isPointerInside() && this.hoveredObject) {
      this.hoveredObject.hovered = false;
      this.hoveredObject = null;
    }

    for (const object of this.objects) {
      object.clamp(this.width, this.height);
    }
  }

  findTopmostObject(x, y) {
    const isTouch = this.pointerIsTouch();
    const touchSlop = isTouch ? 34 : 0;

    for (let i = this.objects.length - 1; i >= 0; i -= 1) {
      const object = this.objects[i];
      if (object.type === "gear" || object.type === "valve") {
        const dx = x - object.x;
        const dy = y - object.y;
        const radius = object.radius + touchSlop;
        if (dx * dx + dy * dy <= radius * radius) {
          return object;
        }
      } else if (object.type === "escapement") {
        const halfWidth = object.width / 2 + touchSlop;
        const halfHeight = object.height / 2 + touchSlop;
        if (Math.abs(x - object.x) <= halfWidth && Math.abs(y - object.y) <= halfHeight) {
          return object;
        }
      }
    }
    return null;
  }

  pointerIsTouch() {
    return this.pointerType === "touch";
  }

  destroy() {
    this.hoveredObject = null;
    this.selectedObject = null;
    this.draggedObject = null;
    this.objects = null;
  }
}
