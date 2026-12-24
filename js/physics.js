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
