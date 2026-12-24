/**
 * Lightweight particle system for brass spark bursts and steam puffs.
 */
export class ParticleSystem {
  constructor(maxParticles = 120) {
    this.maxParticles = maxParticles;
    this.particles = [];
  }

  emitSparks(x, y, count = 12, color = "#e7c076") {
    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const angle = (Math.PI * 2 * i) / count;
      const speed = 55 + (i % 4) * 24;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45,
        maxLife: 0.45,
        size: 2.5 + (i % 3) * 0.8,
        color,
        kind: "spark"
      });
    }
  }

  emitSteam(x, y, count = 6, color = "rgba(220, 224, 232, 0.55)") {
    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      this.particles.push({
        x: x + (i - count / 2) * 4,
        y,
        vx: (i - count / 2) * 8,
        vy: -32 - (i % 3) * 10,
        life: 0.7,
        maxLife: 0.7,
        size: 6 + (i % 3) * 2,
        color,
        kind: "steam"
      });
    }
  }

  update(deltaTime) {
    if (deltaTime <= 0) {
      return;
    }
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx * deltaTime;
      p.y += p.vy * deltaTime;
      p.life -= deltaTime;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    if (!ctx || this.particles.length === 0) {
      return;
    }
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  reset() {
    this.particles.length = 0;
  }
}
