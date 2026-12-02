// Difficulty settings per grid size. Tweak these while playtesting.
// H = left→right, V = top→bottom, D = diagonal ↘, A = diagonal ↙
export type Dir = 'H' | 'V' | 'D' | 'A';

export interface Tier {
  size: number;
  wordCount: [min: number, max: number];
  minLen: number;
  maxLen: number;
  dirs: Dir[];
  reversed: boolean; // allow words to run backwards
}

export const TIERS: Record<number, Tier> = {
  5:  { size: 5,  wordCount: [3, 4],   minLen: 3, maxLen: 5,  dirs: ['H', 'V'],           reversed: false },
  6:  { size: 6,  wordCount: [4, 5],   minLen: 3, maxLen: 6,  dirs: ['H', 'V', 'D'],      reversed: false },
  7:  { size: 7,  wordCount: [5, 6],   minLen: 4, maxLen: 7,  dirs: ['H', 'V', 'D'],      reversed: false },
  8:  { size: 8,  wordCount: [7, 8],   minLen: 4, maxLen: 8,  dirs: ['H', 'V', 'D', 'A'], reversed: true },
  9:  { size: 9,  wordCount: [9, 10],  minLen: 4, maxLen: 9,  dirs: ['H', 'V', 'D', 'A'], reversed: true },
  10: { size: 10, wordCount: [10, 12], minLen: 5, maxLen: 10, dirs: ['H', 'V', 'D', 'A'], reversed: true },
};

export const GRID_SIZES = Object.keys(TIERS).map(Number);

// Campaign: which grid size a level uses.
export function sizeForLevel(level: number): number {
  if (level <= 10) return 5;
  if (level <= 20) return 6;
  if (level <= 30) return 7;
  if (level <= 60) return 8;
  if (level <= 90) return 9;
  return 10;
}

const LEVEL_INTROS: Record<number, string> = {
  1: 'Find words hidden horizontally and vertically.',
  11: 'Diagonal words are now included.',
  21: 'The grid grows to 7x7, with longer words to find.',
  31: 'Words can now run backwards.',
  61: 'The grid grows to 9x9.',
  91: 'Take on the biggest grid yet: 10x10.',
};

export function levelIntro(level: number): string | null {
  return LEVEL_INTROS[level] ?? null;
}
