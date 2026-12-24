/**
 * Clamps a numeric value to the inclusive range [min, max].
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes the Euclidean distance between two 2D points.
 */
export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Formats seconds into mm:ss for HUD timers.
 */
export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Formats current and target pressure for HUD display.
 */
export function formatPressure(current, target) {
  return `${Math.round(current)}% / ${Math.round(target)}%`;
}
