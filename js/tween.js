/**
 * Linear interpolation between a and b by normalized t.
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Cubic ease-out curve for smooth snapping animations.
 */
export function easeOutCubic(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Quadratic ease-in-out curve for gentle pulsing and transitions.
 */
export function easeInOutQuad(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 2 * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
}
