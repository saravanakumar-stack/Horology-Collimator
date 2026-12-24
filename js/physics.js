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
