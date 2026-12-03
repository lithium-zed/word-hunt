export function boardSizeForViewport(width: number, height: number): number {
  return Math.min(Math.min(width, 430) - 36, height * 0.44, 390);
}

export function cellSizeForBoard(boardSize: number, gridSize: number): number {
  if (!Number.isFinite(boardSize) || boardSize <= 0) {
    throw new RangeError('boardSize must be a positive finite number');
  }
  if (!Number.isInteger(gridSize) || gridSize < 1) {
    throw new RangeError('gridSize must be a positive integer');
  }
  return boardSize / gridSize;
}
