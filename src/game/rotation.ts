export function rotateMatrixClockwise(matrix: number[][]): number[][] {
  return matrix[0].map((_, columnIndex) =>
    matrix.map((row) => row[columnIndex]).reverse(),
  );
}
