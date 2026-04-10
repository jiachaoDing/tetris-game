import { useEffect, useRef } from "react";

import { mapKeyboardEventToCommand } from "@/game/input";
import type { GameCommand } from "@/game/types";

export function useKeyboardControls(onCommand: (command: GameCommand) => void): void {
  const onCommandRef = useRef(onCommand);

  useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const command = mapKeyboardEventToCommand(event);

      if (!command) {
        return;
      }

      if (
        event.repeat &&
        (command === "rotate" || command === "restart" || command === "hard_drop")
      ) {
        return;
      }

      event.preventDefault();
      onCommandRef.current(command);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
}
