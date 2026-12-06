export const GameState = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER"
});

export class StateManager {
  constructor(initialState = GameState.MENU) {
    this.currentState = initialState;
    this.menuView = "main";

    this.allowedTransitions = new Map([
      [GameState.MENU, new Set([GameState.PLAYING])],
      [GameState.PLAYING, new Set([GameState.PAUSED, GameState.GAME_OVER, GameState.MENU])],
      [GameState.PAUSED, new Set([GameState.PLAYING, GameState.MENU])],
      [GameState.GAME_OVER, new Set([GameState.MENU, GameState.PLAYING])]
    ]);

    this.buttons = [];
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

    if (nextState === GameState.MENU) {
      this.setMenuView("main");
    } else if (nextState === GameState.PAUSED) {
      this.setButtons([
        { id: "resume", x: 640, y: 392, width: 280, height: 58, hovered: false },
        { id: "menu", x: 640, y: 466, width: 280, height: 58, hovered: false }
      ]);
    } else if (nextState === GameState.GAME_OVER) {
      this.setButtons([
        { id: "again", x: 640, y: 392, width: 280, height: 58, hovered: false },
        { id: "menu", x: 640, y: 466, width: 280, height: 58, hovered: false }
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
        } else if (hit === "instructions") {
          this.setMenuView("instructions");
        } else if (hit === "settings") {
          this.setMenuView("settings");
        } else if (hit === "back") {
          this.setMenuView("main");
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

  setMenuView(view) {
    this.menuView = view;

    if (view === "main") {
      this.setButtons([
        { id: "start", x: 640, y: 400, width: 310, height: 58, hovered: false },
        { id: "instructions", x: 640, y: 474, width: 310, height: 58, hovered: false },
        { id: "settings", x: 640, y: 548, width: 310, height: 58, hovered: false }
      ]);
    } else {
      this.setButtons([
        { id: "back", x: 640, y: 560, width: 250, height: 54, hovered: false }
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
