export const LEVELS = Object.freeze([
  {
    id: 1,
    name: "Basic Calibration",
    description: "Seat the primary brass gear and raise pressure to 60%.",
    difficulty: "Novice",
    parMoves: 10,
    parTime: 30,
    hint: "Seat gear 1 in the upper socket, then raise pressure with the valve.",
    targetPressure: 60,
    initialPressure: 20,
    sequence: false,
    gears: [
      { id: "gear-1", x: 470, y: 360, socket: { x: 640, y: 250, radius: 66 }, radius: 48 }
    ],
    valve: { x: 640, y: 500, radius: 43 },
    indicator: { x: 820, y: 360 }
  },
  {
    id: 2,
    name: "Dual Gear Synchronization",
    description: "Align two paired brass gears and balance pressure at 50%.",
    difficulty: "Apprentice",
    parMoves: 10,
    parTime: 40,
    hint: "Seat both outer gears before dialing the valve to 50%.",
    targetPressure: 50,
    initialPressure: 20,
    sequence: false,
    gears: [
      { id: "gear-1", x: 430, y: 390, socket: { x: 560, y: 260, radius: 58 }, radius: 46 },
      { id: "gear-2", x: 850, y: 390, socket: { x: 720, y: 260, radius: 58 }, radius: 46 }
    ],
    valve: { x: 640, y: 520, radius: 43 },
    indicator: { x: 820, y: 360 }
  },
  {
    id: 3,
    name: "Pressure Regulation",
    description: "Seat three gears across the chassis and stabilize at 65%.",
    difficulty: "Journeyman",
    parMoves: 14,
    parTime: 50,
    hint: "Work from left to right and adjust pressure in 5% increments.",
    targetPressure: 65,
    initialPressure: 20,
    sequence: false,
    gears: [
      { id: "gear-1", x: 360, y: 390, socket: { x: 520, y: 250, radius: 54 }, radius: 44 },
      { id: "gear-2", x: 640, y: 430, socket: { x: 640, y: 250, radius: 54 }, radius: 44 },
      { id: "gear-3", x: 920, y: 390, socket: { x: 760, y: 250, radius: 54 }, radius: 44 }
    ],
    valve: { x: 640, y: 540, radius: 43 },
    indicator: { x: 820, y: 360 }
  },
  {
    id: 4,
    name: "Clockwork Sequence",
    description: "Seat all three gears in strict order before the timer expires.",
    difficulty: "Artisan",
    parMoves: 16,
    parTime: 55,
    hint: "Place gears 1, 2, and 3 in sequence within the 8-second window.",
    targetPressure: 75,
    initialPressure: 20,
    sequence: true,
    sequenceWindow: 8,
    gears: [
      { id: "gear-1", x: 390, y: 420, socket: { x: 560, y: 250, radius: 54 }, radius: 44 },
      { id: "gear-2", x: 640, y: 430, socket: { x: 640, y: 250, radius: 54 }, radius: 44 },
      { id: "gear-3", x: 890, y: 420, socket: { x: 720, y: 250, radius: 54 }, radius: 44 }
    ],
    valve: { x: 640, y: 540, radius: 43 },
    indicator: { x: 820, y: 360 }
  },
  {
    id: 5,
    name: "Master Horologist",
    description: "Complete a four-gear timed sequence and tune pressure to 80%.",
    difficulty: "Master",
    parMoves: 18,
    parTime: 65,
    hint: "Follow the numbered order 1–4 carefully and bring pressure up to 80%.",
    targetPressure: 80,
    initialPressure: 20,
    sequence: true,
    sequenceWindow: 10,
    gears: [
      { id: "gear-1", x: 330, y: 420, socket: { x: 520, y: 220, radius: 52 }, radius: 42 },
      { id: "gear-2", x: 520, y: 470, socket: { x: 600, y: 220, radius: 52 }, radius: 42 },
      { id: "gear-3", x: 760, y: 470, socket: { x: 680, y: 220, radius: 52 }, radius: 42 },
      { id: "gear-4", x: 950, y: 420, socket: { x: 760, y: 220, radius: 52 }, radius: 42 }
    ],
    valve: { x: 640, y: 540, radius: 43 },
    indicator: { x: 820, y: 360 }
  }
]);

const STORAGE_KEY = "horology-unlocked-level";

export function validateLevelConfig(level) {
  if (!level || typeof level !== "object") {
    return false;
  }
  if (!Number.isInteger(level.id) || typeof level.name !== "string") {
    return false;
  }
  if (!Array.isArray(level.gears) || level.gears.length === 0) {
    return false;
  }
  if (!level.valve || !level.indicator) {
    return false;
  }
  return level.targetPressure >= 0 && level.targetPressure <= 100;
}

export class LevelManager {
  constructor() {
    this.levels = LEVELS;
    this.currentLevelIndex = 0;
    this.unlocked = this.loadUnlocked();
  }

  loadUnlocked() {
    try {
      const saved = Number(sessionStorage.getItem(STORAGE_KEY));
      if (Number.isInteger(saved) && saved >= 1 && saved <= this.levels.length) {
        return saved;
      }
    } catch (error) {
      // Session storage can be unavailable in restricted browser contexts.
    }
    return 1;
  }

  saveUnlocked() {
    try {
      sessionStorage.setItem(STORAGE_KEY, String(this.unlocked));
    } catch (error) {
      // Progress still remains available for the lifetime of this manager.
    }
  }

  getCurrentLevel() {
    return this.levels[this.currentLevelIndex];
  }

  getLevel(index) {
    if (index < 0 || index >= this.levels.length) {
      return null;
    }
    return this.levels[index];
  }

  isUnlocked(index) {
    return index >= 0 && index < this.levels.length && index + 1 <= this.unlocked;
  }

  selectLevel(index) {
    if (!this.isUnlocked(index)) {
      return false;
    }
    this.currentLevelIndex = index;
    return true;
  }

  completeCurrentLevel() {
    const completedNumber = this.currentLevelIndex + 1;
    if (completedNumber === this.unlocked && completedNumber < this.levels.length) {
      this.unlocked += 1;
      this.saveUnlocked();
    }
    return completedNumber;
  }

  nextLevel() {
    if (this.currentLevelIndex + 1 >= this.levels.length) {
      return false;
    }
    if (!this.isUnlocked(this.currentLevelIndex + 1)) {
      return false;
    }
    this.currentLevelIndex += 1;
    return true;
  }

  getProgressPercentage() {
    if (this.levels.length === 0) {
      return 0;
    }
    return Math.round((this.unlocked / this.levels.length) * 100);
  }

  resetProgress() {
    this.currentLevelIndex = 0;
    this.unlocked = 1;
    this.saveUnlocked();
  }

  destroy() {
    this.levels = [];
  }
}
