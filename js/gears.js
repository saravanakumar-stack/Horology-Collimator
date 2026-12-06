export class GearAnimator {
  constructor() {
    this.gears = [
      { cx: 112, cy: 124, radius: 122, teeth: 18, innerRatio: 0.72, angle: 0.06, speed: 0.12, color: "rgba(54, 44, 34, 0.58)" },
      { cx: 1176, cy: 118, radius: 108, teeth: 16, innerRatio: 0.69, angle: 0.14, speed: -0.14, color: "rgba(71, 49, 31, 0.54)" },
      { cx: 1194, cy: 610, radius: 142, teeth: 20, innerRatio: 0.74, angle: 0.02, speed: 0.09, color: "rgba(62, 48, 35, 0.52)" },
      { cx: 84, cy: 624, radius: 116, teeth: 17, innerRatio: 0.70, angle: 0.11, speed: -0.11, color: "rgba(52, 44, 37, 0.54)" },
      { cx: 330, cy: 668, radius: 72, teeth: 14, innerRatio: 0.68, angle: 0.25, speed: 0.18, color: "rgba(91, 67, 39, 0.42)" },
      { cx: 640, cy: 360, radius: 112, teeth: 20, innerRatio: 0.47, angle: 0.08, speed: 0.28, color: "rgba(90, 67, 43, 0.68)" },
      { cx: 640, cy: 360, radius: 58, teeth: 12, innerRatio: 0.42, angle: 0.18, speed: -0.46, color: "rgba(151, 112, 61, 0.62)" }
    ];

    this.gears.forAll = undefined;
    this.cacheSprites();
  }

  cacheSprites() {
    for (const gear of this.gears) {
      const diameter = Math.ceil((gear.radius + gear.radius * 0.13) * 2 + 8);
      const canvas = document.createElement("canvas");
      canvas.width = diameter;
      canvas.height = diameter;
      const context = canvas.getContext("2d", { alpha: true });

      if (!context) {
        throw new Error("Unable to create a gear animation Canvas context.");
      }

      gear.sprite = canvas;
      gear.spriteContext = context;
      gear.spriteSize = diameter;
      this.drawGearSprite(context, diameter / 2, gear);
    }
  }

  drawGearSprite(ctx, center, gear) {
    const radius = gear.radius;
    const toothDepth = radius * 0.13;
    const rootRadius = radius * 0.84;
    const steps = gear.teeth * 4;

    ctx.save();
    ctx.translate(center, center);
    ctx.fillStyle = gear.color;
    ctx.strokeStyle = "rgba(193, 149, 82, 0.38)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const r = (i % 4 === 1 || i % 4 === 2) ? radius + toothDepth : rootRadius;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(0, 0, radius * gear.innerRatio, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(224, 184, 112, 0.42)";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.21, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(54, 42, 30, 0.85)";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  update(deltaTime) {
    for (const gear of this.gears) {
      gear.angle = (gear.angle + gear.speed * deltaTime) % (Math.PI * 2);
    }
  }

  render(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.86;

    for (const gear of this.gears) {
      ctx.save();
      ctx.translate(gear.cx, gear.cy);
      ctx.rotate(gear.angle);
      ctx.drawImage(
        gear.sprite,
        -gear.spriteSize / 2,
        -gear.spriteSize / 2,
        gear.spriteSize,
        gear.spriteSize
      );
      ctx.restore();
    }

    ctx.restore();
  }

  destroy() {
    for (const gear of this.gears) {
      gear.sprite.width = 0;
      gear.sprite.height = 0;
      gear.sprite = null;
      gear.spriteContext = null;
    }
    this.gears.length = 0;
  }
}
