import { BOARD_HEIGHT, BOARD_WIDTH, SCORE_BY_LINES } from "@/game/constants";
import type { ActivePiece, BoardCell } from "@/game/types";

export function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: BOARD_HEIGHT }, () => Array.from({ length: BOARD_WIDTH }, () => null));
}

export function cloneBoard(board: BoardCell[][]): BoardCell[][] {
  return board.map((row) => [...row]);
}

export function mergePieceIntoBoard(board: BoardCell[][], piece: ActivePiece): BoardCell[][] {
  const nextBoard = cloneBoard(board);

  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (!cell) {
        return;
      }

      const boardX = piece.x + columnIndex;
      const boardY = piece.y + rowIndex;

      if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
        nextBoard[boardY][boardX] = piece.type;
      }
    });
  });

  return nextBoard;
}

export function clearCompletedLines(board: BoardCell[][]): {
  board: BoardCell[][];
  clearedLines: number;
  scoreDelta: number;
} {
  const remainingRows = board.filter((row) => row.some((cell) => cell === null));
  const clearedLines = BOARD_HEIGHT - remainingRows.length;

  if (clearedLines === 0) {
    return {
      board: board.map((row) => [...row]),
      clearedLines: 0,
      scoreDelta: 0,
    };
  }

  const emptyRows = Array.from({ length: clearedLines }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null),
  );

  return {
    board: [...emptyRows, ...remainingRows],
    clearedLines,
    scoreDelta: SCORE_BY_LINES[clearedLines] ?? 0,
  };
}
