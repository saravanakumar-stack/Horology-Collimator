/**
 * Computes angular velocity (rad/s) from RPM.
 */
export function rpmToAngularVelocity(rpm) {
  return (rpm * 2 * Math.PI) / 60;
}

/**
 * Computes the gear ratio between driver and driven teeth counts.
 */
export function gearRatio(driverTeeth, drivenTeeth) {
  if (driverTeeth <= 0 || drivenTeeth <= 0) {
    return 0;
  }
  return driverTeeth / drivenTeeth;
}

/**
 * Computes the angular speed of a meshed driven gear (reversed direction).
 */
export function computeMeshedSpeed(driverSpeed, driverTeeth, drivenTeeth) {
  return -driverSpeed * gearRatio(driverTeeth, drivenTeeth);
}

/**
 * Computes moment of inertia for a solid or hollow cylindrical brass gear.
 */
export function computeGearInertia(mass, outerRadius, innerRadius = 0) {
  if (mass <= 0 || outerRadius <= 0) {
    return 0;
  }
  const rInner = Math.max(0, Math.min(innerRadius, outerRadius));
  return 0.5 * mass * (outerRadius * outerRadius + rInner * rInner);
}

/**
 * Applies exponential angular damping to a rotating gear's speed.
 */
export function applyAngularDamping(speed, damping, deltaTime) {
  if (deltaTime <= 0) {
    return speed;
  }
  const factor = Math.exp(-Math.max(0, damping) * deltaTime);
  return speed * factor;
}

/**
 * Models a mechanical escapement producing periodic tick-tock impulses.
 */
export class EscapementPhysics {
  constructor(tickInterval = 0.5, impulse = 0.12) {
    this.tickInterval = Math.max(0.05, tickInterval);
    this.impulse = impulse;
    this.accumulator = 0;
    this.direction = 1;
    this.tickCount = 0;
  }

  update(deltaTime) {
    if (deltaTime <= 0) {
      return { ticked: false, impulse: 0, direction: this.direction };
    }
    this.accumulator += deltaTime;
    if (this.accumulator >= this.tickInterval) {
      this.accumulator -= this.tickInterval;
      this.direction *= -1;
      this.tickCount += 1;
      return { ticked: true, impulse: this.impulse * this.direction, direction: this.direction };
    }
    return { ticked: false, impulse: 0, direction: this.direction };
  }

  reset() {
    this.accumulator = 0;
    this.direction = 1;
    this.tickCount = 0;
  }
}

/**
 * Maps puzzle pressure (0–100) to a smooth angular speed scaling factor.
 */
export function pressureToSpeedFactor(pressure, targetPressure = 60) {
  const safePressure = Math.max(0, Math.min(100, pressure));
  const safeTarget = Math.max(1, targetPressure);
  return 0.25 + (safePressure / safeTarget) * 0.75;
}

/**
 * Checks whether two circular gears overlap in 2D space.
 */
export function gearsOverlap(gearA, gearB) {
  const dx = gearB.x - gearA.x;
  const dy = gearB.y - gearA.y;
  const minDistance = gearA.radius + gearB.radius;
  return dx * dx + dy * dy < minDistance * minDistance;
}

/**
 * Clamps frame deltaTime to a safe range to prevent simulation tunneling.
 */
export function clampDeltaTime(deltaTime, maxDt = 0.05) {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    return 0;
  }
  return Math.min(deltaTime, maxDt);
}
