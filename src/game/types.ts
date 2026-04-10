export type PieceType = "I" | "J" | "L" | "O" | "S" | "T" | "Z";

export type BoardCell = PieceType | null;

export type GameCommand =
  | "move_left"
  | "move_right"
  | "rotate"
  | "soft_drop"
  | "hard_drop"
  | "tick"
  | "restart";

export interface ActivePiece {
  type: PieceType;
  matrix: number[][];
  x: number;
  y: number;
}

export interface GameState {
  board: BoardCell[][];
  activePiece: ActivePiece;
  nextQueue: PieceType[];
  score: number;
  linesCleared: number;
  level: number;
  isGameOver: boolean;
}
