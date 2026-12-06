export class PocketWatchBackground {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.canvas = document.createElement("canvas");
    this.canvas.width = width;
    this.canvas.height = height;
    this.context = this.canvas.getContext("2d", { alpha: false });

    if (!this.context) {
      throw new Error("Unable to create the background Canvas context.");
    }

    this.build();
  }

  build() {
    const ctx = this.context;
    ctx.clearRect(0, 0, this.width, this.height);

    this.drawBase(ctx);
    this.drawOuterMechanism(ctx);
    this.drawInnerPlate(ctx);
    this.drawClockwork(ctx);
    this.drawScrewDetails(ctx);
    this.drawBrassBorder(ctx);
    this.drawLighting(ctx);
  }

  drawBase(ctx) {
    const base = ctx.createRadialGradient(640, 344, 20, 640, 344, 760);
    base.addColorStop(0, "#26384a");
    base.addColorStop(0.36, "#162330");
    base.addColorStop(0.72, "#0b121b");
    base.addColorStop(1, "#05080d");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = "#adc1d0";
    ctx.lineWidth = 1;
    for (let y = 4; y < this.height; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y + 3);
      ctx.stroke();
    }
    ctx.restore();

    const vignette = ctx.createRadialGradient(640, 360, 280, 640, 360, 720);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(0.72, "rgba(0, 0, 0, 0.18)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.72)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawGear(ctx, cx, cy, radius, teeth, innerRatio, rotation = 0, color = "rgba(83, 63, 42, 0.52)") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(193, 149, 82, 0.38)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    const toothDepth = radius * 0.13;
    const rootRadius = radius * 0.84;
    const steps = teeth * 4;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      let r = rootRadius;
      if (i % 4 === 1 || i % 4 === 2) r = radius + toothDepth;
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
    ctx.arc(0, 0, radius * innerRatio, 0, Math.PI * 2);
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

  drawOuterMechanism(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.86;

    this.drawGear(ctx, 112, 124, 122, 18, 0.72, 0.06, "rgba(54, 44, 34, 0.58)");
    this.drawGear(ctx, 1176, 118, 108, 16, 0.69, 0.14, "rgba(71, 49, 31, 0.54)");
    this.drawGear(ctx, 1194, 610, 142, 20, 0.74, 0.02, "rgba(62, 48, 35, 0.52)");
    this.drawGear(ctx, 84, 624, 116, 17, 0.7, 0.11, "rgba(52, 44, 37, 0.54)");
    this.drawGear(ctx, 330, 668, 72, 14, 0.68, 0.25, "rgba(91, 67, 39, 0.42)");

    ctx.restore();
  }

  drawInnerPlate(ctx) {
    const ctx2 = this.context;

    ctx.save();
    ctx.translate(640, 360);

    ctx.fillStyle = "rgba(9, 15, 22, 0.62)";
    ctx.strokeStyle = "rgba(179, 139, 78, 0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 472, 290, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(202, 164, 96, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 452, 270, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 416, 238, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(122, 157, 175, 0.12)";
    ctx.stroke();

    ctx.restore();
  }

  drawClockwork(ctx) {
    ctx.save();
    ctx.translate(640, 360);

    ctx.strokeStyle = "rgba(204, 164, 93, 0.18)";
    ctx.lineWidth = 2;
    for (let r = 270; r <= 420; r += 30) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(153, 177, 187, 0.12)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 280, Math.sin(angle) * 280);
      ctx.lineTo(Math.cos(angle) * 430, Math.sin(angle) * 430);
      ctx.stroke();
    }

    ctx.restore();

    this.drawGear(ctx, 640, 360, 112, 20, 0.47, 0.08, "rgba(90, 67, 43, 0.68)");
    this.drawGear(ctx, 640, 360, 58, 12, 0.42, 0.18, "rgba(151, 112, 61, 0.62)");

    ctx.save();
    ctx.strokeStyle = "rgba(215, 177, 103, 0.22)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(640, 360, 168, -0.9, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(640, 360, 168, 2.55, 5.2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(640, 360);
    ctx.strokeStyle = "rgba(188, 203, 207, 0.13)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-430, -50);
    ctx.bezierCurveTo(-260, -180, -120, 150, 60, 30);
    ctx.bezierCurveTo(190, -55, 290, -145, 420, -20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-360, 180);
    ctx.bezierCurveTo(-170, 60, 40, 210, 210, 120);
    ctx.bezierCurveTo(300, 72, 360, 45, 405, 110);
    ctx.stroke();
    ctx.restore();
  }

  drawScrew(ctx, x, y, radius = 10) {
    ctx.save();
    ctx.translate(x, y);

    const metal = ctx.createRadialGradient(-radius * 0.3, -radius * 0.35, 1, 0, 0, radius);
    metal.addColorStop(0, "#e1c27e");
    metal.addColorStop(0.22, "#9b7747");
    metal.addColorStop(0.68, "#4a3928");
    metal.addColorStop(1, "#1b1712");

    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(242, 210, 145, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = "#16130f";
    ctx.lineWidth = Math.max(2, radius * 0.22);
    ctx.beginPath();
    ctx.moveTo(-radius * 0.58, 0);
    ctx.lineTo(radius * 0.58, 0);
    ctx.stroke();

    ctx.restore();
  }

  drawScrewDetails(ctx) {
    const positions = [
      [168, 92], [1112, 92], [170, 628], [1110, 628],
      [432, 76], [848, 76], [432, 644], [848, 644],
      [270, 360], [1010, 360], [360, 220], [920, 220]
    ];

    positions.forEach(([x, y], index) => {
      this.drawScrew(ctx, x, y, index < 8 ? 9 : 7);
    });

    for (let i = 0; i < 44; i++) {
      const angle = (i / 44) * Math.PI * 2;
      const x = 640 + Math.cos(angle) * 482;
      const y = 360 + Math.sin(angle) * 302;
      if (i % 4 === 0) {
        ctx.fillStyle = "rgba(211, 174, 105, 0.42)";
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawBrassBorder(ctx) {
    ctx.save();

    const border = ctx.createLinearGradient(0, 0, this.width, this.height);
    border.addColorStop(0, "rgba(229, 194, 128, 0.62)");
    border.addColorStop(0.18, "rgba(102, 73, 44, 0.35)");
    border.addColorStop(0.5, "rgba(218, 179, 107, 0.46)");
    border.addColorStop(0.82, "rgba(91, 65, 39, 0.38)");
    border.addColorStop(1, "rgba(238, 201, 132, 0.58)");

    ctx.strokeStyle = border;
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, this.width - 18, this.height - 18);

    ctx.strokeStyle = "rgba(8, 10, 12, 0.82)";
    ctx.lineWidth = 5;
    ctx.strokeRect(23, 23, this.width - 46, this.height - 46);

    ctx.strokeStyle = "rgba(220, 179, 105, 0.5)";
    ctx.lineWidth = 1;
    ctx.strokeRect(31, 31, this.width - 62, this.height - 62);

    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(220, 183, 113, 0.28)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(46 + i * 8, 48);
      ctx.lineTo(250 + i * 8, 48);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(this.width - 250 - i * 8, this.height - 48);
      ctx.lineTo(this.width - 46 - i * 8, this.height - 48);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawLighting(ctx) {
    ctx.save();

    const warmLeft = ctx.createRadialGradient(190, 170, 10, 190, 170, 290);
    warmLeft.addColorStop(0, "rgba(235, 181, 96, 0.16)");
    warmLeft.addColorStop(1, "rgba(235, 181, 96, 0)");
    ctx.fillStyle = warmLeft;
    ctx.fillRect(0, 0, 480, 460);

    const warmRight = ctx.createRadialGradient(1090, 560, 10, 1090, 560, 300);
    warmRight.addColorStop(0, "rgba(203, 154, 76, 0.13)");
    warmRight.addColorStop(1, "rgba(203, 154, 76, 0)");
    ctx.fillStyle = warmRight;
    ctx.fillRect(790, 260, 490, 460);

    const centerGlow = ctx.createRadialGradient(640, 350, 20, 640, 350, 310);
    centerGlow.addColorStop(0, "rgba(176, 205, 215, 0.045)");
    centerGlow.addColorStop(0.7, "rgba(88, 113, 127, 0.018)");
    centerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = centerGlow;
    ctx.fillRect(300, 20, 680, 680);

    ctx.restore();
  }

  render(ctx) {
    ctx.drawImage(this.canvas, 0, 0, this.width, this.height);
  }
}
