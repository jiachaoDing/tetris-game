import type { PieceType } from "@/game/types";

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const CELL_SIZE = 28;

export const INITIAL_GRAVITY_MS = 700;
export const MIN_GRAVITY_MS = 140;
export const GRAVITY_STEP_MS = 55;

export const SCORE_PER_SOFT_DROP = 1;
export const SCORE_PER_HARD_DROP = 2;
export const SCORE_BY_LINES: Record<number, number> = {
  0: 0,
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

export const PIECE_COLORS: Record<PieceType, string> = {
  I: "#4fd1c5",
  J: "#60a5fa",
  L: "#f59e0b",
  O: "#fcd34d",
  S: "#34d399",
  T: "#c084fc",
  Z: "#f87171",
};
