"use client";

import { PIECE_COLORS } from "@/game/constants";
import { PIECE_MATRICES } from "@/game/pieces";
import type { PieceType } from "@/game/types";

interface NextPiecePreviewProps {
  pieceType: PieceType | null;
}

function trimMatrix(matrix: number[][]): number[][] {
  const occupiedRows = matrix.filter((row) => row.some(Boolean));
  const occupiedColumns = matrix[0]
    .map((_, columnIndex) => occupiedRows.some((row) => row[columnIndex]))
    .map((isOccupied, columnIndex) => (isOccupied ? columnIndex : -1))
    .filter((columnIndex) => columnIndex >= 0);

  if (occupiedRows.length === 0 || occupiedColumns.length === 0) {
    return [[0]];
  }

  const firstColumn = occupiedColumns[0];
  const lastColumn = occupiedColumns[occupiedColumns.length - 1];

  return occupiedRows.map((row) => row.slice(firstColumn, lastColumn + 1));
}

export function NextPiecePreview({ pieceType }: NextPiecePreviewProps) {
  const matrix = pieceType ? trimMatrix(PIECE_MATRICES[pieceType]) : [[0]];

  return (
    <article className="nextPieceCard glass-panel">
      <div className="nextPieceHeader">
        <span>Upcoming Sequence</span>
        <strong>{pieceType ?? "--"}</strong>
      </div>

      <div className="nextPieceGridWrapper">
        <div
          className="nextPieceGrid"
          style={{
            gridTemplateColumns: `repeat(${matrix[0]?.length ?? 1}, 1fr)`,
            gridTemplateRows: `repeat(${matrix.length}, 1fr)`,
          }}
        >
          {matrix.flatMap((row, rowIndex) =>
            row.map((cell, columnIndex) => {
              const styleObj = cell && pieceType
                ? { "--piece-color": PIECE_COLORS[pieceType] } as React.CSSProperties
                : undefined;
                
              return (
                <span
                  key={`${rowIndex}-${columnIndex}`}
                  className={cell ? "nextPieceCell isFilled" : "nextPieceCell"}
                  style={styleObj}
                />
              );
            }),
          )}
        </div>
      </div>
    </article>
  );
}
