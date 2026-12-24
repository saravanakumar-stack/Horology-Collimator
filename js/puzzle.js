import { distance } from "./utils.js";

export class Puzzle {
  constructor(gear, valve, indicator, levelConfig = null) {
    this.gear = gear;
    this.valve = valve;
    this.indicator = indicator;
    this.levelConfig = levelConfig;

    this.entityManager = gear?.entityManager || null;
    this.gears = levelConfig?.gears
      ? (Array.isArray(gear) ? gear : (gear ? [gear] : []))
      : (gear ? [gear] : []);

    this.sockets = levelConfig?.gears?.map((gearConfig, index) => ({
      gearId: gearConfig.id,
      ...gearConfig.socket
    })) || [{ gearId: gear?.id, x: 640, y: 250, radius: 66 }];

    this.pressure = levelConfig?.initialPressure ?? 20;
    this.targetPressure = levelConfig?.targetPressure ?? 60;
    this.sequence = levelConfig?.sequence === true;
    this.sequenceWindow = levelConfig?.sequenceWindow ?? 0;
    this.sequenceStep = 0;
    this.sequenceTimer = 0;
    this.completed = false;
    this.activationProgress = 0;
    this.feedback = levelConfig ? `Level ${levelConfig.id}: ${levelConfig.name}.` : "Position the brass gear and set pressure to 60%.";
    this.feedbackType = "neutral";
    this.feedbackTimer = 0;
    this.moves = 0;
    this.elapsedTime = 0;
    this.errors = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.initialPositions = new Map();

    for (let i = 0; i < this.gears.length; i += 1) {
      const gearEntity = this.gears[i];
      const gearConfig = levelConfig?.gears?.[i];
      if (gearConfig) {
        gearEntity.x = gearConfig.x;
        gearEntity.y = gearConfig.y;
        gearEntity.rotation = i % 2 === 0 ? 0.08 : -0.08;
      }
      gearEntity.placed = false;
      this.initialPositions.set(gearEntity.id, { x: gearEntity.x, y: gearEntity.y, rotation: gearEntity.rotation });
    }

    if (this.valve && levelConfig?.valve) {
      this.valve.x = levelConfig.valve.x;
      this.valve.y = levelConfig.valve.y;
      this.initialPositions.set("pressure-valve", { x: this.valve.x, y: this.valve.y, rotation: this.valve.rotation });
    } else if (this.valve) {
      this.initialPositions.set("pressure-valve", { x: this.valve.x, y: this.valve.y, rotation: this.valve.rotation });
    }
  }

  reset() {
    for (let i = 0; i < this.gears.length; i += 1) {
      const gearEntity = this.gears[i];
      const initialPosition = this.initialPositions.get(gearEntity.id);
      if (initialPosition) {
        gearEntity.x = initialPosition.x;
        gearEntity.y = initialPosition.y;
        gearEntity.rotation = initialPosition.rotation;
      }
      gearEntity.placed = false;
      gearEntity.selected = false;
      gearEntity.hovered = false;
    }

    const valveInitial = this.initialPositions.get("pressure-valve");
    if (this.valve && valveInitial) {
      this.valve.x = valveInitial.x;
      this.valve.y = valveInitial.y;
      this.valve.rotation = valveInitial.rotation;
    }

    this.pressure = this.levelConfig?.initialPressure ?? 20;
    this.sequenceStep = 0;
    this.sequenceTimer = 0;
    this.completed = false;
    this.activationProgress = 0;
    this.moves = 0;
    this.elapsedTime = 0;
    this.errors = 0;
    this.streak = 0;
    this.bestStreak = 0;
    if (this.indicator) {
      this.indicator.rotation = -0.12;
    }
    this.setFeedback("Level reset. Position the gears and set pressure.", "neutral", 3);
  }

  setFeedback(message, type = "neutral", duration = 2.5) {
    this.feedback = message;
    this.feedbackType = type;
    this.feedbackTimer = duration;
  }

  adjustPressure(direction) {
    if (this.completed) {
      return "completion";
    }

    const previous = this.pressure;
    this.pressure = Math.min(100, Math.max(0, this.pressure + direction * 5));

    if (this.pressure === previous) {
      this.setFeedback(this.pressure === 100 ? "Maximum pressure reached." : "Minimum pressure reached.", "invalid", 2);
      return "invalid";
    }

    this.setFeedback(`Pressure adjusted to ${this.pressure}%.`, "neutral", 1.5);
    this.moves += 1;
    if (this.valve) {
      this.valve.rotation += direction * 0.10;
    }
    this.checkActivation();
    return "adjusted";
  }

  tryPlaceGear(gearIndex) {
    if (this.completed) {
      return "completion";
    }

    const gearEntity = typeof gearIndex === "object" ? gearIndex : this.gears[gearIndex];
    const gearEntityIndex = this.gears.indexOf(gearEntity);
    const socket = this.sockets[gearEntityIndex];

    if (!gearEntity || !socket) {
      return "invalid";
    }

    if (distance(gearEntity.x, gearEntity.y, socket.x, socket.y) <= socket.radius) {
      if (this.sequence) {
        const expectedGear = this.gears[this.sequenceStep];
        if (expectedGear && gearEntity !== expectedGear) {
          gearEntity.placed = false;
          const initial = this.initialPositions.get(gearEntity.id);
          if (initial) {
            gearEntity.x = initial.x;
            gearEntity.y = initial.y;
          }
          this.errors += 1;
          this.streak = 0;
          this.setFeedback(`Sequence error. Place gear ${this.sequenceStep + 1} first.`, "invalid", 3);
          return "invalid";
        }

        if (this.sequenceStep === 0) {
          this.sequenceTimer = this.sequenceWindow;
        } else if (this.sequenceTimer <= 0) {
          this.resetSequence();
          this.setFeedback("Sequence timed out. Begin the clockwork order again.", "invalid", 3);
          return "invalid";
        }

        this.sequenceStep += 1;
      }

      gearEntity.x = socket.x;
      gearEntity.y = socket.y;
      gearEntity.rotation = 0;
      gearEntity.placed = true;
      this.moves += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }
      this.setFeedback("Brass gear seated correctly.", "success", 2.5);
      this.checkActivation();
      return "placed";
    }

    gearEntity.placed = false;
    const initial = this.initialPositions.get(gearEntity.id);
    if (initial) {
      gearEntity.x = initial.x;
      gearEntity.y = initial.y;
    }
    this.errors += 1;
    this.streak = 0;
    this.setFeedback("Incorrect placement. Return the gear to its socket.", "invalid", 2.5);
    return "invalid";
  }

  resetSequence() {
    this.sequenceStep = 0;
    this.sequenceTimer = 0;
    for (const gearEntity of this.gears) {
      gearEntity.placed = false;
      const initial = this.initialPositions.get(gearEntity.id);
      if (initial) {
        gearEntity.x = initial.x;
        gearEntity.y = initial.y;
        gearEntity.rotation = initial.rotation;
      }
    }
  }

  checkActivation() {
    const allGearsPlaced = this.gears.every((gear) => gear.placed);
    const sequenceComplete = !this.sequence || this.sequenceStep === this.gears.length;
    const correctPressure = this.pressure === this.targetPressure;

    if (allGearsPlaced && sequenceComplete && correctPressure) {
      this.completed = true;
      this.activationProgress = 0;
      this.setFeedback("Machine activated — puzzle complete!", "success", 99);
      return true;
    }

    if (allGearsPlaced && !correctPressure) {
      this.setFeedback(`All gears seated. Adjust pressure to ${this.targetPressure}%.`, "partial", 2.5);
    } else if (!allGearsPlaced && correctPressure) {
      this.setFeedback("Pressure aligned. Seat all brass gears.", "partial", 2.5);
    }

    return false;
  }

  update(deltaTime) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= deltaTime;
    }

    if (!this.completed && deltaTime > 0) {
      this.elapsedTime += deltaTime;
    }

    if (this.sequence && this.sequenceTimer > 0 && this.sequenceStep > 0 && !this.completed) {
      this.sequenceTimer -= deltaTime;
      if (this.sequenceTimer <= 0) {
        this.resetSequence();
        this.setFeedback("Sequence timed out. Begin the clockwork order again.", "invalid", 3);
      }
    }

    if (this.completed) {
      this.activationProgress = Math.min(1, this.activationProgress + deltaTime * 0.5);
      if (this.indicator) {
        this.indicator.rotation += deltaTime * 1.8;
      }
    } else {
      const placedCount = this.gears.filter((gear) => gear.placed).length;
      if (this.indicator) {
        if (placedCount > 0 || this.pressure === this.targetPressure) {
          this.indicator.rotation = Math.sin(Date.now() * 0.002) * 0.12;
        } else {
          this.indicator.rotation = -0.12;
        }
      }
    }

    this.checkStatusIndicator();
  }

  checkStatusIndicator() {
    if (!this.indicator) {
      return;
    }
    const placedCount = this.gears.filter((gear) => gear.placed).length;
    if (this.completed) {
      this.indicator.status = "activated";
    } else if (placedCount > 0 || this.pressure === this.targetPressure) {
      this.indicator.status = "partial";
    } else {
      this.indicator.status = "inactive";
    }
  }

  getHint() {
    if (this.completed) {
      return "Puzzle complete. Advance to the next level.";
    }
    const nextGearIndex = this.sequence
      ? this.sequenceStep
      : this.gears.findIndex((gear) => !gear.placed);
    if (nextGearIndex >= 0 && nextGearIndex < this.gears.length) {
      return `Seat gear ${nextGearIndex + 1} into its matching socket.`;
    }
    if (this.pressure < this.targetPressure) {
      return `Increase pressure to ${this.targetPressure}%.`;
    }
    if (this.pressure > this.targetPressure) {
      return `Decrease pressure to ${this.targetPressure}%.`;
    }
    return this.levelConfig?.hint || "Align all gears and pressure.";
  }

  getStarRating() {
    if (!this.completed) {
      return 0;
    }
    const parMoves = this.levelConfig?.parMoves ?? this.gears.length + 10;
    const parTime = this.levelConfig?.parTime ?? 60;
    if (this.errors === 0 && this.moves <= parMoves && this.elapsedTime <= parTime) {
      return 3;
    }
    if (this.moves <= parMoves * 1.5 && this.elapsedTime <= parTime * 1.8) {
      return 2;
    }
    return 1;
  }

  getSummary() {
    return {
      completed: this.completed,
      moves: this.moves,
      errors: this.errors,
      elapsedTime: this.elapsedTime,
      streak: this.streak,
      bestStreak: this.bestStreak,
      stars: this.getStarRating(),
      pressure: this.pressure,
      targetPressure: this.targetPressure
    };
  }

  getStatus() {
    const placedCount = this.gears.filter((gear) => gear.placed).length;
    return {
      gearPlaced: placedCount === this.gears.length,
      placedCount,
      totalGears: this.gears.length,
      pressure: this.pressure,
      targetPressure: this.targetPressure,
      status: this.completed ? "activated" : (placedCount > 0 || this.pressure === this.targetPressure ? "partial" : "inactive"),
      completed: this.completed,
      activationProgress: this.activationProgress,
      feedback: this.feedback,
      feedbackType: this.feedbackType,
      sequenceStep: this.sequenceStep,
      sequenceTimer: this.sequenceTimer,
      moves: this.moves,
      elapsedTime: this.elapsedTime,
      errors: this.errors
    };
  }

  destroy() {
    this.entityManager = null;
    this.gears = [];
    this.gear = null;
    this.valve = null;
    this.indicator = null;
  }
}
