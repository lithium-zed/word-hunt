// Difficulty settings. Edit BANDS to tune the campaign curve.
// H = left→right, V = top→bottom, D = diagonal ↘, A = diagonal ↙
// reverseChance = chance (0–1) that a word is placed backwards (NOIL for LION).
export type Dir = 'H' | 'V' | 'D' | 'A';

export const SECONDS_PER_WORD_BY_SIZE: Record<number, number> = {
  5: 10,
  6: 10,
  7: 14,
  8: 14,
  9: 18,
  10: 18,
};

export const DAILY_SECONDS_PER_WORD = 25;

export const DAILY_CONFIG = {
  size: 12,
  wordCount: [11, 13] as const,
  minLen: 3,
  maxLen: 10,
  shortLen: [3, 5] as const,
  middleLen: [6, 8] as const,
  longLen: [9, 10] as const,
  minShortWords: 3,
  minLongWords: 2,
  dirs: ['H', 'V', 'D', 'A'] as Dir[],
  reverseChance: 0.5,
  generationAttempts: 200,
};

export interface Tier {
  size: number;
  wordCount: [min: number, max: number];
  minLen: number;
  maxLen: number;
  dirs: Dir[];
  reverseChance: number;
}

interface Band extends Tier {
  upTo: number; // last campaign level this band applies to
}

const ALL: Dir[] = ['H', 'V', 'D', 'A'];

const BANDS: Band[] = [
  { upTo: 10,       size: 5,  wordCount: [3, 4],   minLen: 3, maxLen: 5,  dirs: ['H', 'V'],      reverseChance: 0 },
  { upTo: 15,       size: 6,  wordCount: [4, 5],   minLen: 3, maxLen: 6,  dirs: ['H', 'V', 'D'], reverseChance: 0 },    // + diagonals
  { upTo: 20,       size: 6,  wordCount: [5, 6],   minLen: 4, maxLen: 6,  dirs: ALL,             reverseChance: 0.2 },  // + both diagonals, some backwards
  { upTo: 30,       size: 7,  wordCount: [5, 7],   minLen: 4, maxLen: 7,  dirs: ALL,             reverseChance: 0.3 },
  { upTo: 45,       size: 8,  wordCount: [7, 8],   minLen: 4, maxLen: 8,  dirs: ALL,             reverseChance: 0.4 },
  { upTo: 60,       size: 9,  wordCount: [8, 10],  minLen: 4, maxLen: 9,  dirs: ALL,             reverseChance: 0.5 },
  { upTo: 80,       size: 10, wordCount: [10, 12], minLen: 5, maxLen: 10, dirs: ALL,             reverseChance: 0.5 },
  { upTo: Infinity, size: 10, wordCount: [12, 14], minLen: 5, maxLen: 10, dirs: ALL,             reverseChance: 0.6 },
];

function stripBand({ upTo: _upTo, ...tier }: Band): Tier {
  return tier;
}

// Campaign: the settings for a given level.
export function tierForLevel(level: number): Tier {
  const band = BANDS.find((b) => level <= b.upTo) ?? BANDS[BANDS.length - 1];
  return stripBand(band);
}

// Unlimited mode: one preset per grid size (the hardest campaign band using that size).
export const TIERS: Record<number, Tier> = {};
for (const b of BANDS) TIERS[b.size] = stripBand(b);

// Unlimited mode overrides for the three biggest grids: more words, a wide mix of
// word lengths, all four directions evenly, and only occasional backwards words.
const UNLIMITED_BIG: Tier[] = [
  { size: 8,  wordCount: [10, 12], minLen: 3, maxLen: 8,  dirs: ALL, reverseChance: 0.2 },
  { size: 9,  wordCount: [13, 15], minLen: 3, maxLen: 9,  dirs: ALL, reverseChance: 0.2 },
  { size: 10, wordCount: [15, 18], minLen: 3, maxLen: 10, dirs: ALL, reverseChance: 0.2 },
];
for (const t of UNLIMITED_BIG) TIERS[t.size] = t;

export const GRID_SIZES = Object.keys(TIERS).map(Number);

export function sizeForLevel(level: number): number {
  return tierForLevel(level).size;
}

// Message to show when a level introduces something new (or null).
export function levelIntro(level: number): string | null {
  if (level === 11) return 'New: words can now run diagonally ↘';
  if (level === 16) return 'New: words can go backwards too (NOIL = LION) and ↙ diagonals';
  if (level === 21) return 'Bigger grid: 7×7!';
  if (level === 31) return 'Bigger grid: 8×8!';
  if (level === 46) return 'Bigger grid: 9×9!';
  if (level === 61) return 'Top size: 10×10!';
  return null;
}
