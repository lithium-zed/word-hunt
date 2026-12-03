import { DAILY_SECONDS_PER_WORD, SECONDS_PER_WORD_BY_SIZE } from './tiers';

export type ScoringMode = 'campaign' | 'unlimited' | 'daily';

export interface WordResult {
  word: string;
}

export interface CompletionMetrics {
  stars: number;
  elapsedMs: number;
  score: number;
}

export interface CampaignBest {
  bestStars: number;
  bestTimeMs: number;
  bestScore: number;
}

export interface UnlimitedBest {
  bestTimeMs: number;
  bestScore: number;
}

function assertNonNegativeFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative finite number`);
  }
}

export function calculateParSeconds(
  wordCount: number,
  gridSize: number,
  mode: ScoringMode = 'campaign'
): number {
  assertNonNegativeFinite(wordCount, 'wordCount');
  if (!Number.isInteger(wordCount)) throw new RangeError('wordCount must be an integer');
  if (mode === 'daily') return wordCount * DAILY_SECONDS_PER_WORD;

  const secondsPerWord = SECONDS_PER_WORD_BY_SIZE[gridSize];
  if (secondsPerWord === undefined) throw new RangeError(`Unsupported grid size: ${gridSize}`);
  return wordCount * secondsPerWord;
}

export function calculateStars(hintsUsed: number, elapsedMs: number, parSeconds: number): number {
  assertNonNegativeFinite(hintsUsed, 'hintsUsed');
  assertNonNegativeFinite(elapsedMs, 'elapsedMs');
  assertNonNegativeFinite(parSeconds, 'parSeconds');
  if (!Number.isInteger(hintsUsed)) throw new RangeError('hintsUsed must be an integer');

  const parMs = parSeconds * 1000;
  if (hintsUsed === 0 && elapsedMs <= parMs) return 3;
  if (hintsUsed <= 1 && elapsedMs <= parMs * 2) return 2;
  return 1;
}

export function calculateScore(
  words: readonly WordResult[],
  elapsedSeconds: number,
  hintsUsed: number,
  parSeconds: number,
  isDaily = false
): number {
  assertNonNegativeFinite(elapsedSeconds, 'elapsedSeconds');
  assertNonNegativeFinite(hintsUsed, 'hintsUsed');
  assertNonNegativeFinite(parSeconds, 'parSeconds');
  if (!Number.isInteger(hintsUsed)) throw new RangeError('hintsUsed must be an integer');

  const base = words.reduce((sum, { word }) => sum + 100 + 10 * word.length, 0);
  const speedBonus = Math.max(0, Math.round((parSeconds - elapsedSeconds) * 5));
  const hintPenalty = 75 * hintsUsed;
  return Math.max(0, base + speedBonus - hintPenalty) + (isDaily ? 200 : 0);
}

export function formatElapsedTime(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function updateCampaignBest(
  current: CampaignBest | undefined,
  result: CompletionMetrics
): { best: CampaignBest; isNewBest: boolean } {
  const previous = current ?? { bestStars: 0, bestTimeMs: 0, bestScore: 0 };
  const best = {
    bestStars: Math.max(previous.bestStars, result.stars),
    bestTimeMs:
      previous.bestTimeMs > 0
        ? Math.min(previous.bestTimeMs, result.elapsedMs)
        : result.elapsedMs,
    bestScore: Math.max(previous.bestScore, result.score),
  };
  return {
    best,
    isNewBest:
      current === undefined ||
      best.bestStars > previous.bestStars ||
      best.bestTimeMs < previous.bestTimeMs ||
      best.bestScore > previous.bestScore,
  };
}

export function updateUnlimitedBest(
  current: UnlimitedBest | undefined,
  result: CompletionMetrics
): { best: UnlimitedBest; isNewBest: boolean } {
  const previous = current ?? { bestTimeMs: 0, bestScore: 0 };
  const best = {
    bestTimeMs:
      previous.bestTimeMs > 0
        ? Math.min(previous.bestTimeMs, result.elapsedMs)
        : result.elapsedMs,
    bestScore: Math.max(previous.bestScore, result.score),
  };
  return {
    best,
    isNewBest:
      current === undefined ||
      best.bestTimeMs < previous.bestTimeMs ||
      best.bestScore > previous.bestScore,
  };
}
