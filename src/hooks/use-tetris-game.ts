import { useCallback, useEffect, useRef, useState } from "react";

import { applyGameCommand, createGameState, getGravityInterval, stepGame } from "@/game/engine";
import { createSeededRandom } from "@/game/randomizer";
import type { GameCommand, GameState } from "@/game/types";
import { useAnimationFrame } from "@/hooks/use-animation-frame";

export interface UseTetrisGameResult {
  gameState: GameState;
  dispatchCommand: (command: GameCommand) => void;
}

export function useTetrisGame(initialSeed: number): UseTetrisGameResult {
  const [gameState, setGameState] = useState<GameState>(() =>
    createGameState(createSeededRandom(initialSeed)),
  );
  const stateRef = useRef(gameState);
  const lastTimestampRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  const dispatchCommand = useCallback((command: GameCommand) => {
    if (command === "restart") {
      lastTimestampRef.current = null;
      accumulatedRef.current = 0;
    }

    setGameState((currentState) => applyGameCommand(currentState, command));
  }, []);

  useAnimationFrame((timestamp) => {
    const currentState = stateRef.current;

    if (currentState.isGameOver) {
      lastTimestampRef.current = timestamp;
      return;
    }

    if (lastTimestampRef.current === null) {
      lastTimestampRef.current = timestamp;
      return;
    }

    accumulatedRef.current += timestamp - lastTimestampRef.current;
    lastTimestampRef.current = timestamp;

    const gravityInterval = getGravityInterval(currentState.level);

    if (accumulatedRef.current < gravityInterval) {
      return;
    }

    const ticksToApply = Math.floor(accumulatedRef.current / gravityInterval);
    accumulatedRef.current %= gravityInterval;

    let nextState = currentState;

    for (let tickIndex = 0; tickIndex < ticksToApply; tickIndex += 1) {
      nextState = stepGame(nextState);
    }

    stateRef.current = nextState;
    setGameState(nextState);
  });

  return {
    gameState,
    dispatchCommand,
  };
}
