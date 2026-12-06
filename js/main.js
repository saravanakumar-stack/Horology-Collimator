import { Game } from "./game.js";

const canvas = document.querySelector("#game-canvas");

if (!canvas) {
  throw new Error("Game canvas not found.");
}

const game = new Game(canvas);
game.initialize();

window.addEventListener("pagehide", () => {
  game.destroy();
}, { once: true });
