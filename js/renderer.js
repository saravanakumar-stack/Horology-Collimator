export class Renderer {
  constructor(canvas, logicalWidth = 1280, logicalHeight = 720) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new TypeError("A valid canvas element is required.");
    }

    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });

    if (!this.context) {
      throw new Error("Unable to initialize the Canvas 2D context.");
    }

    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.pixelRatio = 0;
    this.background = null;
    this.gearAnimator = null;
    this.interactionManager = null;
    this.stateManager = null;
    this.puzzle = null;
    this.audioManager = null;
    this.levelManager = null;
    this.boundHandleResize = () => this.resize();

    window.addEventListener("resize", this.boundHandleResize);
    if (window.visualViewport) {
      this.boundHandleVisualViewport = () => this.resize();
      window.visualViewport.addEventListener("resize", this.boundHandleVisualViewport);
    }
    this.resize();
  }

  setBackground(background) {
    this.background = background;
  }

  setGearAnimator(gearAnimator) {
    this.gearAnimator = gearAnimator;
  }

  setInteractionManager(interactionManager) {
    this.interactionManager = interactionManager;
  }

  setStateManager(stateManager) {
    this.stateManager = stateManager;
  }

  setPuzzle(puzzle) {
    this.puzzle = puzzle;
  }

  setAudioManager(audioManager) {
    this.audioManager = audioManager;
  }

  setLevelManager(levelManager) {
    this.levelManager = levelManager;
  }

  resize() {
    const rawPixelRatio = window.devicePixelRatio || 1;
    const pixelRatio = Math.min(3, Math.max(1, rawPixelRatio));
    const backingWidth = Math.round(this.logicalWidth * pixelRatio);
    const backingHeight = Math.round(this.logicalHeight * pixelRatio);

    if (
      this.pixelRatio === pixelRatio
      && this.canvas.width === backingWidth
      && this.canvas.height === backingHeight
    ) {
      return;
    }

    this.pixelRatio = pixelRatio;
    this.canvas.width = backingWidth;
    this.canvas.height = backingHeight;

    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    this.context.imageSmoothingEnabled = true;
    this.clear();
  }

  clear() {
    this.context.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  renderBackground() {
    if (this.background) {
      this.background.render(this.context);
    }
  }

  renderGearAnimations() {
    if (this.gearAnimator) {
      this.gearAnimator.render(this.context);
    }
  }

  renderInteractions() {
    if (!this.interactionManager) {
      return;
    }

    for (const object of this.interactionManager.objects) {
      if (!object.hovered && !object.selected) {
        continue;
      }

      const ctx = this.context;
      ctx.save();
      ctx.translate(object.x, object.y);
      ctx.rotate(object.rotation);
      ctx.strokeStyle = "rgba(235, 198, 119, 0.82)";
      ctx.lineWidth = object.selected ? 4 : 2.5;
      ctx.shadowColor = "rgba(226, 177, 88, 0.78)";
      ctx.shadowBlur = object.selected ? 14 : 8;

      if (object.type === "escapement") {
        ctx.strokeRect(-object.width / 2 - 7, -object.height / 2 - 7, object.width + 14, object.height + 14);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, object.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  renderEntities(entityManager) {
    if (entityManager) {
      entityManager.render(this.context);
    }
  }

  renderPuzzle(puzzle) {
    if (!puzzle) {
      return;
    }

    const ctx = this.context;
    const status = puzzle.getStatus();

    ctx.save();
    for (const socket of puzzle.sockets) {
      const gear = puzzle.gears.find((item) => item.id === socket.gearId);
      ctx.save();
      ctx.translate(socket.x, socket.y);
      ctx.strokeStyle = gear?.placed ? "#f1d18f" : "rgba(205, 167, 97, 0.75)";
      ctx.fillStyle = gear?.placed ? "rgba(214, 176, 106, 0.18)" : "rgba(10, 15, 21, 0.82)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, socket.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(puzzle.activationProgress * Math.PI * 2);
      ctx.strokeStyle = "rgba(232, 200, 132, 0.5)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * socket.radius * 0.78, Math.sin(angle) * socket.radius * 0.78);
        ctx.lineTo(Math.cos(angle) * socket.radius * 0.88, Math.sin(angle) * socket.radius * 0.88);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(8, 13, 19, 0.92)";
    ctx.fillRect(24, 24, 308, 112);
    ctx.strokeStyle = "rgba(210, 174, 107, 0.72)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 308, 112);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 13px Georgia";
    ctx.fillText("CURRENT OBJECTIVE", 42, 48);
    ctx.fillStyle = "#e9e4d6";
    ctx.font = "16px Georgia";
    ctx.fillText(status.gearPlaced ? `Adjust pressure to ${status.targetPressure}%` : `Place ${status.totalGears - status.placedCount} gear(s)`, 42, 76);

    ctx.fillStyle = status.gearPlaced ? "#79b58d" : "#d6b06a";
    ctx.font = "700 14px Georgia";
    ctx.fillText(`GEARS: ${status.placedCount}/${status.totalGears}`, 42, 106);

    ctx.fillStyle = "rgba(8, 13, 19, 0.92)";
    ctx.fillRect(948, 24, 308, 112);
    ctx.strokeRect(948, 24, 308, 112);

    ctx.fillStyle = "#ead39a";
    ctx.font = "700 13px Georgia";
    ctx.fillText("PRESSURE", 968, 48);

    ctx.fillStyle = "#161d26";
    ctx.fillRect(968, 62, 268, 18);
    ctx.fillStyle = status.pressure === status.targetPressure ? "#77b88c" : "#c49a55";
    ctx.fillRect(968, 62, 268 * status.pressure / 100, 18);
    ctx.strokeStyle = "rgba(236, 205, 143, 0.8)";
    ctx.strokeRect(968, 62, 268, 18);

    ctx.fillStyle = "#e9e4d6";
    ctx.font = "700 14px Georgia";
    ctx.fillText(`${status.pressure}%  / TARGET ${status.targetPressure}%`, 968, 112);

    ctx.fillStyle = "rgba(8, 13, 19, 0.94)";
    ctx.fillRect(390, 624, 500, 72);
    ctx.strokeStyle = status.feedbackType === "invalid" ? "#b96a57" : (status.feedbackType === "success" ? "#82b98f" : "rgba(210, 174, 107, 0.72)");
    ctx.strokeRect(390, 624, 500, 72);
    ctx.textAlign = "center";
    ctx.fillStyle = status.feedbackType === "invalid" ? "#d99a82" : "#ead39a";
    ctx.font = "700 15px Georgia";
    ctx.fillText(status.feedback, 640, 660);

    ctx.textAlign = "left";
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 12px Georgia";
    ctx.fillText(`MACHINE: ${status.status.toUpperCase()}`, 42, 154);

    if (this.levelManager) {
      const level = this.levelManager.getCurrentLevel();
      ctx.fillText(`LEVEL ${level.id}: ${level.name}`, 42, 174);
    }

    this.drawControlButton(1040, 38, 40, 44, "R", "restart");
    this.drawControlButton(1088, 38, 52, 44, this.audioManager && this.audioManager.musicEnabled ? "M:ON" : "M:OFF", "music");
    this.drawControlButton(1148, 38, 52, 44, this.audioManager && this.audioManager.effectsEnabled ? "S:ON" : "S:OFF", "sound");
    this.drawControlButton(1208, 38, 40, 44, "II", "pause");

    if (status.completed) {
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(214, 176, 106, 0.95)";
      ctx.font = "700 36px Georgia";
      ctx.fillText("PUZZLE COMPLETE", 640, 185);

      const coarse = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
      const rect = this.canvas.getBoundingClientRect();
      const scaleY = rect.height / 720;
      const completionHeight = coarse ? Math.max(58, 44 / scaleY) : 58;
      if (coarse) {
        this.drawCompletionButton(480, 270, 320, completionHeight, this.levelManager?.currentLevelIndex < 4 ? "NEXT LEVEL" : "MASTER COMPLETED");
        this.drawCompletionButton(480, 430, 320, completionHeight, "RETRY LEVEL");
        this.drawCompletionButton(480, 590, 320, completionHeight, "LEVEL SELECTION");
      } else {
        this.drawCompletionButton(480, 520, 320, 58, this.levelManager?.currentLevelIndex < 4 ? "NEXT LEVEL" : "MASTER COMPLETED");
        this.drawCompletionButton(480, 590, 320, 58, "RETRY LEVEL");
        this.drawCompletionButton(480, 660, 320, 48, "LEVEL SELECTION");
      }
    }

    ctx.restore();
  }

  drawControlButton(x, y, width, height, label) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(43, 49, 55, 0.96)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(214, 176, 106, 0.82)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 12px Georgia";
    ctx.fillText(label, x + width / 2, y + height / 2);
  }

  renderState() {
    if (!this.stateManager || this.stateManager.isPlaying()) {
      return;
    }

    const ctx = this.context;
    ctx.save();
    ctx.fillStyle = "rgba(5, 9, 14, 0.82)";
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (this.stateManager.isMenu()) {
      this.drawMenu();
    } else if (this.stateManager.isPaused()) {
      this.drawPauseScreen();
    } else {
      this.drawGameOverScreen();
    }

    ctx.restore();
  }

  drawPanel(width = 520, height = 380) {
    const ctx = this.context;
    const x = (this.logicalWidth - width) / 2;
    const y = (this.logicalHeight - height) / 2;

    const panelGradient = ctx.createLinearGradient(x, y, x + width, y + height);
    panelGradient.addColorStop(0, "rgba(28, 39, 53, 0.97)");
    panelGradient.addColorStop(0.55, "rgba(13, 21, 30, 0.98)");
    panelGradient.addColorStop(1, "rgba(39, 31, 22, 0.97)");

    ctx.fillStyle = panelGradient;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(218, 181, 111, 0.9)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    ctx.strokeStyle = "rgba(255, 225, 164, 0.32)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 9, y + 9, width - 18, height - 18);
  }

  drawMenu() {
    const ctx = this.context;

    if (this.stateManager.menuView === "main") {
      const compact = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
      this.drawPanel(compact ? 560 : 560, compact ? 620 : 410);
      ctx.fillStyle = "#ead39a";
      ctx.font = "700 18px Georgia";
      ctx.fillText("PRECISION MECHANISM", 640, compact ? 85 : 250);

      ctx.fillStyle = "#f1e7c8";
      ctx.font = "700 46px Georgia";
      ctx.fillText("HOROLOGY", 640, compact ? 125 : 292);
      ctx.fillStyle = "#d6b06a";
      ctx.fillText("COLLIMATOR", 640, compact ? 165 : 338);

      this.drawStateButton("start", "START GAME");
      this.drawStateButton("levels", "LEVEL SELECTION");
      this.drawStateButton("instructions", "INSTRUCTIONS");
      this.drawStateButton("settings", "SETTINGS");
    } else if (this.stateManager.menuView === "levels") {
      this.drawPanel(760, 480);
      ctx.fillStyle = "#ead39a";
      ctx.font = "700 34px Georgia";
      ctx.fillText("LEVEL SELECTION", 640, 245);

      for (let i = 0; i < 5; i += 1) {
        const button = this.stateManager.buttons.find((item) => item.id === `level-${i + 1}`);
        if (!button) continue;
        const level = this.levelManager?.levels[i];
        const unlocked = button.unlocked;
        const x = button.x - button.width / 2;
        const y = button.y - button.height / 2;

        ctx.fillStyle = unlocked ? "rgba(88, 67, 43, 0.92)" : "rgba(24, 29, 36, 0.92)";
        ctx.fillRect(x, y, button.width, button.height);
        ctx.strokeStyle = unlocked ? "#d6b06a" : "rgba(154, 154, 154, 0.45)";
        ctx.strokeRect(x, y, button.width, button.height);
        ctx.fillStyle = unlocked ? "#ead39a" : "#777b7d";
        ctx.font = "700 15px Georgia";
        ctx.fillText(`LEVEL ${i + 1}`, button.x, button.y - 12);
        ctx.font = "12px Georgia";
        ctx.fillText(unlocked ? level.name : "LOCKED", button.x, button.y + 12);
      }

      this.drawStateButton("back", "BACK");
    } else {
      this.drawPanel(620, 420);

      ctx.fillStyle = "#ead39a";
      ctx.font = "700 34px Georgia";
      ctx.fillText(this.stateManager.menuView === "instructions" ? "INSTRUCTIONS" : "SETTINGS", 640, 250);

      ctx.fillStyle = "#c9c1aa";
      ctx.font = "20px Georgia";
      if (this.stateManager.menuView === "instructions") {
        ctx.fillText("Select and drag the brass components.", 640, 330);
        ctx.fillText("Press Escape to return or pause.", 640, 370);
      } else {
        ctx.fillText("Settings controls are reserved for a future task.", 640, 350);
      }

      this.drawStateButton("back", "BACK");
    }
  }

  drawPauseScreen() {
    this.drawPanel(520, 330);
    const ctx = this.context;
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 42px Georgia";
    ctx.fillText("MECHANISM PAUSED", 640, 290);
    this.drawStateButton("resume", "RESUME");
    this.drawStateButton("menu", "MAIN MENU");
  }

  drawGameOverScreen() {
    this.drawPanel(520, 330);
    const ctx = this.context;
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 42px Georgia";
    ctx.fillText("MECHANISM STOPPED", 640, 290);
    this.drawStateButton("again", "PLAY AGAIN");
    this.drawStateButton("menu", "MAIN MENU");
  }

  drawStateButton(id, label) {
    const button = this.stateManager.buttons.find((item) => item.id === id);
    if (!button) {
      return;
    }

    const ctx = this.context;
    const x = button.x - button.width / 2;
    const y = button.y - button.height / 2;

    ctx.fillStyle = button.hovered
      ? "rgba(168, 123, 65, 0.82)"
      : "rgba(63, 48, 33, 0.92)";
    ctx.fillRect(x, y, button.width, button.height);

    ctx.strokeStyle = button.hovered
      ? "#f1d18f"
      : "rgba(208, 171, 106, 0.9)";
    ctx.lineWidth = button.hovered ? 3 : 2;
    ctx.strokeRect(x, y, button.width, button.height);

    ctx.fillStyle = "#f1e7c8";
    ctx.font = "700 17px Georgia";
    ctx.fillText(label, button.x, button.y + 1);
  }

  drawCompletionButton(x, y, width, height, label) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(43, 49, 55, 0.96)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(214, 176, 106, 0.9)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ead39a";
    ctx.font = "700 16px Georgia";
    ctx.fillText(label, x + width / 2, y + height / 2);
  }

  destroy() {
    window.removeEventListener("resize", this.boundHandleResize);
    if (window.visualViewport && this.boundHandleVisualViewport) {
      window.visualViewport.removeEventListener("resize", this.boundHandleVisualViewport);
    }
  }
}
