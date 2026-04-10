import type { GameCommand } from "@/game/types";

export function mapKeyboardEventToCommand(event: KeyboardEvent): GameCommand | null {
  switch (event.code) {
    case "ArrowLeft":
      return "move_left";
    case "ArrowRight":
      return "move_right";
    case "ArrowUp":
    case "Space":
      return "rotate";
    case "ArrowDown":
      return "soft_drop";
    case "Enter":
      return "hard_drop";
    case "KeyR":
      return "restart";
    default:
      return null;
  }
}
