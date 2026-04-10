import { BOARD_HEIGHT, BOARD_WIDTH } from "@/game/constants";
import type { ActivePiece, BoardCell } from "@/game/types";

export function hasCollision(board: BoardCell[][], piece: ActivePiece): boolean {
  return piece.matrix.some((row, rowIndex) =>
    row.some((cell, columnIndex) => {
      if (!cell) {
        return false;
      }

      const boardX = piece.x + columnIndex;
      const boardY = piece.y + rowIndex;

      if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
        return true;
      }

      if (boardY < 0) {
        return false;
      }

      return board[boardY][boardX] !== null;
    }),
  );
}
