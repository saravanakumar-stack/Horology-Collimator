export class Puzzle {
  constructor(gear, valve, indicator) {
    this.gear = gear;
    this.valve = valve;
    this.indicator = indicator;

    this.socket = { x: 640, y: 250, radius: 66 };
    this.pressure = 20;
    this.targetPressure = 60;
    this.gearPlaced = false;
    this.completed = false;
    this.activationProgress = 0;
    this.feedback = "Position the brass gear and set pressure to 60%.";
    this.feedbackType = "neutral";
    this.feedbackTimer = 0;
    this.initialPositions = {
      gear: { x: gear.x, y: gear.y },
      valve: { x: valve.x, y: valve.y }
    };
  }

  reset() {
    this.gear.x = this.initialPositions.gear.x;
    this.gear.y = this.initialPositions.gear.y;
    this.gear.rotation = 0.08;
    this.valve.x = this.initialPositions.valve.x;
    this.valve.y = this.initialPositions.valve.y;
    this.valve.rotation = 0.25;
    this.pressure = 20;
    this.gearPlaced = false;
    this.completed = false;
    this.activationProgress = 0;
    this.indicator.rotation = -0.12;
    this.setFeedback("Puzzle reset. Position the brass gear and set pressure.", "neutral", 3);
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
    this.valve.rotation += direction * 0.10;
    this.checkActivation();
    return "adjusted";
  }

  tryPlaceGear() {
    if (this.completed) {
      return "completion";
    }

    const dx = this.gear.x - this.socket.x;
    const dy = this.gear.y - this.socket.y;

    if (Math.sqrt(dx * dx + dy * dy) <= this.socket.radius) {
      this.gear.x = this.socket.x;
      this.gear.y = this.socket.y;
      this.gear.rotation = 0;
      this.gearPlaced = true;
      this.setFeedback("Brass gear seated correctly.", "success", 2.5);
      this.checkActivation();
      return "placed";
    }

    this.setFeedback("Incorrect placement. Return the gear to the socket.", "invalid", 2.5);
    this.gearPlaced = false;
    return "invalid";
  }

  checkActivation() {
    if (this.gearPlaced && this.pressure === this.targetPressure) {
      this.completed = true;
      this.activationProgress = 0;
      this.setFeedback("Machine activated — puzzle complete!", "success", 99);
      return true;
    }

    if (this.gearPlaced && this.pressure !== this.targetPressure) {
      this.setFeedback("Gear seated. Adjust pressure to exactly 60%.", "partial", 2.5);
    } else if (!this.gearPlaced && this.pressure === this.targetPressure) {
      this.setFeedback("Pressure aligned. Seat the brass gear.", "partial", 2.5);
    }

    return false;
  }

  update(deltaTime) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= deltaTime;
    }

    if (this.completed) {
      this.activationProgress = Math.min(1, this.activationProgress + deltaTime * 0.5);
      this.indicator.rotation += deltaTime * 1.8;
    } else if (this.gearPlaced || this.pressure === this.targetPressure) {
      this.indicator.rotation = Math.sin(Date.now() * 0.002) * 0.12;
    } else {
      this.indicator.rotation = -0.12;
    }

    this.checkStatusIndicator();
  }

  checkStatusIndicator() {
    if (this.completed) {
      this.indicator.status = "activated";
    } else if (this.gearPlaced || this.pressure === this.targetPressure) {
      this.indicator.status = "partial";
    } else {
      this.indicator.status = "inactive";
    }
  }

  getStatus() {
    return {
      gearPlaced: this.gearPlaced,
      pressure: this.pressure,
      targetPressure: this.targetPressure,
      status: this.completed ? "activated" : (this.gearPlaced || this.pressure === this.targetPressure ? "partial" : "inactive"),
      completed: this.completed,
      activationProgress: this.activationProgress,
      feedback: this.feedback,
      feedbackType: this.feedbackType
    };
  }

  destroy() {
    this.gear = null;
    this.valve = null;
    this.indicator = null;
  }
}
