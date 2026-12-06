export class Entity {
  constructor(config = {}) {
    this.id = config.id || `entity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.x = config.x || 0;
    this.y = config.y || 0;
    this.width = config.width || 0;
    this.height = config.height || 0;
    this.rotation = config.rotation || 0;
    this.visible = config.visible !== false;
    this.active = config.active !== false;
    this.destroyed = false;
  }

  update(deltaTime) {
    if (!this.active || !this.visible || this.destroyed) {
      return;
    }
  }

  render(context) {
    if (!this.active || !this.visible || this.destroyed) {
      return;
    }
  }

  getBounds() {
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height / 2,
      bottom: this.y + this.height / 2
    };
  }

  contains(x, y) {
    const bounds = this.getBounds();
    return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
  }

  clamp(width, height) {
    this.x = Math.min(width - this.width / 2, Math.max(this.width / 2, this.x));
    this.y = Math.min(height - this.height / 2, Math.max(this.height / 2, this.y));
  }

  destroy() {
    this.destroyed = true;
    this.active = false;
    this.visible = false;
  }
}

export class BrassGearEntity extends Entity {
  constructor(config = {}) {
    super({
      id: config.id || "brass-gear",
      x: config.x ?? 470,
      y: config.y ?? 360,
      width: config.radius ? config.radius * 2 : 96,
      height: config.radius ? config.radius * 2 : 96,
      rotation: config.rotation ?? 0.08,
      visible: config.visible,
      active: config.active
    });
    this.radius = config.radius || 48;
    this.type = "gear";
    this.selected = false;
    this.hovered = false;
  }

  contains(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }

  clamp(width, height) {
    this.x = Math.min(width - this.radius, Math.max(this.radius, this.x));
    this.y = Math.min(height - this.radius, Math.max(this.radius, this.y));
  }

  render(context) {
    if (!this.active || !this.visible || this.destroyed) {
      return;
    }

    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.fillStyle = "#a77943";
    context.strokeStyle = "#d2ad69";
    context.lineWidth = 2;
    context.beginPath();

    const teeth = 12;
    const steps = teeth * 4;
    for (let i = 0; i < steps; i += 1) {
      const angle = (i / steps) * Math.PI * 2;
      const radius = i % 4 === 1 || i % 4 === 2 ? this.radius : this.radius * 0.84;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    context.closePath();
    context.fill();
    context.stroke();

    context.strokeStyle = "rgba(244, 211, 145, 0.72)";
    context.beginPath();
    context.arc(0, 0, this.radius * 0.66, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = "#31281f";
    context.beginPath();
    context.arc(0, 0, this.radius * 0.23, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
}

export class PressureValveEntity extends Entity {
  constructor(config = {}) {
    super({
      id: config.id || "pressure-valve",
      x: config.x ?? 640,
      y: config.y ?? 500,
      width: config.radius ? config.radius * 2 : 86,
      height: config.radius ? config.radius * 2 : 86,
      rotation: config.rotation ?? 0.25,
      visible: config.visible,
      active: config.active
    });
    this.radius = config.radius || 43;
    this.type = "valve";
    this.selected = false;
    this.hovered = false;
  }

  contains(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }

  clamp(width, height) {
    this.x = Math.min(width - this.radius, Math.max(this.radius, this.x));
    this.y = Math.min(height - this.radius, Math.max(this.radius, this.y));
  }

  render(context) {
    if (!this.active || !this.visible || this.destroyed) {
      return;
    }

    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.fillStyle = "#80603b";
    context.strokeStyle = "#dab56f";
    context.lineWidth = 3;

    context.beginPath();
    context.moveTo(-this.radius * 0.35, -this.radius);
    context.lineTo(this.radius * 0.35, -this.radius);
    context.lineTo(this.radius * 0.13, -this.radius * 0.18);
    context.lineTo(this.radius * 0.18, this.radius * 0.35);
    context.lineTo(this.radius, this.radius * 0.18);
    context.lineTo(this.radius, this.radius * 0.55);
    context.lineTo(this.radius * 0.2, this.radius * 0.42);
    context.lineTo(0, this.radius);
    context.lineTo(-this.radius * 0.2, this.radius * 0.42);
    context.lineTo(-this.radius, this.radius * 0.55);
    context.lineTo(-this.radius, this.radius * 0.18);
    context.lineTo(-this.radius * 0.18, this.radius * 0.35);
    context.lineTo(-this.radius * 0.13, -this.radius * 0.18);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#1b1c1d";
    context.beginPath();
    context.arc(0, 0, this.radius * 0.23, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
}

export class MechanicalIndicatorEntity extends Entity {
  constructor(config = {}) {
    super({
      id: config.id || "mechanical-indicator",
      x: config.x ?? 820,
      y: config.y ?? 360,
      width: config.width ?? 128,
      height: config.height ?? 58,
      rotation: config.rotation ?? -0.12,
      visible: config.visible,
      active: config.active
    });
    this.type = "escapement";
    this.selected = false;
    this.hovered = false;
  }

  render(context) {
    if (!this.active || !this.visible || this.destroyed) {
      return;
    }

    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.fillStyle = "#80603a";
    context.strokeStyle = "#d9b372";
    context.lineWidth = 3;

    context.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    context.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    context.strokeStyle = "rgba(240, 205, 137, 0.78)";
    context.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      context.beginPath();
      context.moveTo(i * 22, -this.height * 0.38);
      context.lineTo(i * 18, this.height * 0.38);
      context.stroke();
    }

    context.fillStyle = "#28231d";
    context.beginPath();
    context.arc(-this.width * 0.36, 0, 9, 0, Math.PI * 2);
    context.arc(this.width * 0.36, 0, 9, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
}
