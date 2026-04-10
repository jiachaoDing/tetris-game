import { BOARD_HEIGHT, BOARD_WIDTH, CELL_SIZE, PIECE_COLORS } from "@/game/constants";
import type { BoardCell, GameState, PieceType } from "@/game/types";

function drawCell(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  fillColor: string,
): void {
  context.fillStyle = fillColor;
  context.fillRect(x, y, CELL_SIZE, CELL_SIZE);

  context.strokeStyle = "rgba(15, 23, 42, 0.35)";
  context.lineWidth = 2;
  context.strokeRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
}

function drawBoardCells(
  context: CanvasRenderingContext2D,
  board: BoardCell[][],
  activeCells?: { type: PieceType; x: number; y: number }[],
): void {
  board.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      context.fillStyle = "#0f172a";
      context.fillRect(columnIndex * CELL_SIZE, rowIndex * CELL_SIZE, CELL_SIZE, CELL_SIZE);

      context.strokeStyle = "rgba(148, 163, 184, 0.08)";
      context.strokeRect(columnIndex * CELL_SIZE, rowIndex * CELL_SIZE, CELL_SIZE, CELL_SIZE);

      if (cell) {
        drawCell(context, columnIndex * CELL_SIZE, rowIndex * CELL_SIZE, PIECE_COLORS[cell]);
      }
    });
  });

  activeCells?.forEach((cell) => {
    drawCell(context, cell.x * CELL_SIZE, cell.y * CELL_SIZE, PIECE_COLORS[cell.type]);
  });
}

export function renderGame(
  context: CanvasRenderingContext2D,
  state: GameState,
): void {
  context.clearRect(0, 0, BOARD_WIDTH * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);
  context.fillStyle = "#020617";
  context.fillRect(0, 0, BOARD_WIDTH * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);

  const activeCells = state.activePiece.matrix.flatMap((row, rowIndex) =>
    row.flatMap((cell, columnIndex) =>
      cell
        ? [
            {
              type: state.activePiece.type,
              x: state.activePiece.x + columnIndex,
              y: state.activePiece.y + rowIndex,
            },
          ]
        : [],
    ),
  );

  drawBoardCells(context, state.board, activeCells);

  if (state.isGameOver) {
    context.fillStyle = "rgba(2, 6, 23, 0.7)";
    context.fillRect(0, 0, BOARD_WIDTH * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);

    context.fillStyle = "#f8fafc";
    context.font = "bold 28px sans-serif";
    context.textAlign = "center";
    context.fillText("Game Over", (BOARD_WIDTH * CELL_SIZE) / 2, (BOARD_HEIGHT * CELL_SIZE) / 2 - 8);
    context.font = "16px sans-serif";
    context.fillText("Press R to restart", (BOARD_WIDTH * CELL_SIZE) / 2, (BOARD_HEIGHT * CELL_SIZE) / 2 + 24);
  }
}
