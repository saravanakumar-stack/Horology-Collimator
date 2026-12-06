export const GameState = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER"
});

export class StateManager {
  constructor(initialState = GameState.MENU, canvas = null) {
    this.currentState = initialState;
    this.canvas = canvas;
    this.menuView = "main";

    this.allowedTransitions = new Map([
      [GameState.MENU, new Set([GameState.PLAYING])],
      [GameState.PLAYING, new Set([GameState.PAUSED, GameState.GAME_OVER, GameState.MENU])],
      [GameState.PAUSED, new Set([GameState.PLAYING, GameState.MENU])],
      [GameState.GAME_OVER, new Set([GameState.MENU, GameState.PLAYING])]
    ]);

    this.buttons = [];
    this.levelManager = null;
    this.pendingLevelRequest = null;
    this.setMenuView("main");
  }

  transition(nextState) {
    if (nextState === this.currentState) {
      return false;
    }

    const allowed = this.allowedTransitions.get(this.currentState);
    if (!allowed || !allowed.has(nextState)) {
      return false;
    }

    this.currentState = nextState;

    const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
    const rect = this.canvas?.getBoundingClientRect();
    const touchHeight = coarsePointer && rect?.height
      ? Math.max(58, 44 / (rect.height / 720))
      : 58;

    if (nextState === GameState.MENU) {
      this.setMenuView("main");
    } else if (nextState === GameState.PAUSED) {
      this.setButtons([
        { id: "resume", x: 640, y: coarsePointer ? 330 : 392, width: 280, height: touchHeight, hovered: false },
        { id: "menu", x: 640, y: coarsePointer ? 480 : 466, width: 280, height: touchHeight, hovered: false }
      ]);
    } else if (nextState === GameState.GAME_OVER) {
      this.setButtons([
        { id: "again", x: 640, y: coarsePointer ? 330 : 392, width: 280, height: touchHeight, hovered: false },
        { id: "menu", x: 640, y: coarsePointer ? 480 : 466, width: 280, height: touchHeight, hovered: false }
      ]);
    }

    return true;
  }

  isMenu() {
    return this.currentState === GameState.MENU;
  }

  isPlaying() {
    return this.currentState === GameState.PLAYING;
  }

  isPaused() {
    return this.currentState === GameState.PAUSED;
  }

  isGameOver() {
    return this.currentState === GameState.GAME_OVER;
  }

  getState() {
    return this.currentState;
  }

  update(input) {
    const pointer = input.getPointer();

    if (this.isMenu()) {
      if (this.menuView !== "main" && input.wasKeyPressed("Escape")) {
        this.setMenuView("main");
        return;
      }

      this.updateMenuHover(pointer);

      if (input.wasPointerPressed()) {
        const hit = this.findButton(pointer.x, pointer.y);

        if (hit === "start") {
          this.transition(GameState.PLAYING);
        } else if (hit === "levels") {
          this.setMenuView("levels");
        } else if (hit === "instructions") {
          this.setMenuView("instructions");
        } else if (hit === "settings") {
          this.setMenuView("settings");
        } else if (hit === "back") {
          this.setMenuView("main");
        } else if (typeof hit === "string" && hit.startsWith("level-")) {
          const levelIndex = Number(hit.replace("level-", "")) - 1;
          if (this.levelManager && this.levelManager.isUnlocked(levelIndex)) {
            this.pendingLevelRequest = levelIndex;
            this.transition(GameState.PLAYING);
          }
        }
      }

      return;
    }

    if (input.wasKeyPressed("Escape")) {
      if (this.isPlaying()) {
        this.transition(GameState.PAUSED);
      } else if (this.isPaused()) {
        this.transition(GameState.PLAYING);
      } else if (this.isGameOver()) {
        this.transition(GameState.MENU);
      }
    }

    if (this.isPaused() && input.wasPointerPressed()) {
      const hit = this.findButton(pointer.x, pointer.y);
      if (hit === "resume") {
        this.transition(GameState.PLAYING);
      } else if (hit === "menu") {
        this.transition(GameState.MENU);
      }
    }

    if (this.isGameOver() && input.wasPointerPressed()) {
      const hit = this.findButton(pointer.x, pointer.y);
      if (hit === "again") {
        this.transition(GameState.PLAYING);
      } else if (hit === "menu") {
        this.transition(GameState.MENU);
      }
    }

    this.updateMenuHover(pointer);
  }

  setButtons(buttons) {
    this.buttons = buttons;
  }

  setLevelManager(levelManager) {
    this.levelManager = levelManager;
  }

  setMenuView(view) {
    this.menuView = view;

    const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches
      || navigator.maxTouchPoints > 0;
    const rect = this.canvas?.getBoundingClientRect();
    const cssScaleY = rect?.height ? rect.height / 720 : 1;
    const touchHeight = coarsePointer && cssScaleY > 0
      ? Math.max(54, 44 / cssScaleY)
      : 54;

    const levelHeight = coarsePointer && cssScaleY > 0
      ? Math.max(78, 44 / cssScaleY)
      : 78;

    if (view === "main") {
      const compact = coarsePointer;
      this.setButtons([
        { id: "start", x: 640, y: compact ? 195 : 390, width: 310, height: touchHeight, hovered: false },
        { id: "levels", x: 640, y: compact ? 305 : 456, width: 310, height: touchHeight, hovered: false },
        { id: "instructions", x: 640, y: compact ? 415 : 522, width: 310, height: touchHeight, hovered: false },
        { id: "settings", x: 640, y: compact ? 525 : 588, width: 310, height: touchHeight, hovered: false }
      ]);
    } else if (view === "levels") {
      const buttons = [];
      for (let i = 0; i < 5; i += 1) {
        const unlocked = this.levelManager ? this.levelManager.isUnlocked(i) : i === 0;
        buttons.push({
          id: `level-${i + 1}`,
          x: 390 + (i % 3) * 250,
          y: coarsePointer ? (i < 3 ? 260 : 430) : (i < 3 ? 330 : 430),
          width: 210,
          height: levelHeight,
          hovered: false,
          unlocked
        });
      }
      buttons.push({ id: "back", x: 640, y: coarsePointer ? 620 : 540, width: 250, height: touchHeight, hovered: false });
      this.setButtons(buttons);
    } else {
      this.setButtons([
        { id: "back", x: 640, y: 560, width: 250, height: touchHeight, hovered: false }
      ]);
    }
  }

  updateMenuHover(pointer) {
    for (const button of this.buttons) {
      button.hovered = pointer.hover
        && pointer.x >= button.x - button.width / 2
        && pointer.x <= button.x + button.width / 2
        && pointer.y >= button.y - button.height / 2
        && pointer.y <= button.y + button.height / 2;
    }
  }

  findButton(x, y) {
    for (let i = this.buttons.length - 1; i >= 0; i -= 1) {
      const button = this.buttons[i];
      if (x >= button.x - button.width / 2
        && x <= button.x + button.width / 2
        && y >= button.y - button.height / 2
        && y <= button.y + button.height / 2) {
        return button.id;
      }
    }
    return null;
  }

  destroy() {
    this.buttons.length = 0;
  }
}
