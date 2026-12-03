import type { WordPack } from './wordPacks';
import { DAILY_CONFIG } from './tiers';

const DIRECTIONS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const;

export function countOccurrences(grid: string[][], word: string): number {
  const size = grid.length;
  if (!word || word.length > size || grid.some((row) => row.length !== size)) return 0;

  let count = 0;
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      for (const [dr, dc] of DIRECTIONS) {
        const endRow = row + dr * (word.length - 1);
        const endColumn = column + dc * (word.length - 1);
        if (endRow < 0 || endRow >= size || endColumn < 0 || endColumn >= size) continue;

        let matches = true;
        for (let index = 0; index < word.length; index++) {
          if (grid[row + dr * index][column + dc * index] !== word[index]) {
            matches = false;
            break;
          }
        }
        if (matches) count++;
      }
    }
  }
  return count;
}

export function findPackWordsInGrid(
  grid: string[][],
  pack: WordPack,
  excludeTargets: string[]
): string[] {
  const excluded = new Set(excludeTargets.map((word) => word.toUpperCase()));
  return [...new Set(pack.words.map((word) => word.toUpperCase()))].filter(
    (word) => !excluded.has(word) && countOccurrences(grid, word) > 0
  );
}

export function isValidDailyGrid(
  grid: string[][],
  targetWords: string[],
  pack: WordPack
): boolean {
  return (
    grid.length === DAILY_CONFIG.size &&
    grid.every((row) => row.length === DAILY_CONFIG.size) &&
    targetWords.every((word) => countOccurrences(grid, word) === 1) &&
    findPackWordsInGrid(grid, pack, targetWords).length === 0
  );
}
