"use client";

import { useEffect, useRef } from "react";

import { BOARD_HEIGHT, BOARD_WIDTH, CELL_SIZE } from "@/game/constants";
import { renderGame } from "@/game/render";
import type { GameState } from "@/game/types";

interface GameCanvasProps {
  gameState: GameState;
}

export function GameCanvas({ gameState }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    renderGame(context, gameState);
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={BOARD_WIDTH * CELL_SIZE}
      height={BOARD_HEIGHT * CELL_SIZE}
      className="gameCanvas"
    />
  );
}
