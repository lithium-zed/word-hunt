import { mulberry32, type Puzzle, type PlacedWord } from './generatePuzzle';
import { DAILY_CONFIG, type Dir } from './tiers';
import { ALL_WORD_PACKS, type WordPack } from './wordPacks';
import { isValidDailyGrid } from './dailyValidation';

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const EPOCH_OFFSET = daysFromCivil(2024, 1, 1);

export interface DailyProgress {
  dateKey: string;
  foundWords: string[];
  elapsedMs: number;
  hintsUsed: number;
}

export interface DailyHistoryEntry {
  dateKey: string;
  theme: string;
  stars: number;
  timeMs: number;
  score: number;
  hintsUsed: number;
}

export interface DailyStreakState {
  dailyStreak: number;
  bestStreak: number;
  lastDailyCompletedKey: string | null;
}

export const DAILY_PACKS = ALL_WORD_PACKS.filter((pack) => pack.words.length >= 40);
export const EXCLUDED_DAILY_PACKS = ALL_WORD_PACKS.filter((pack) => pack.words.length < 40);

function daysFromCivil(year: number, month: number, day: number): number {
  const adjustedYear = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(adjustedYear / 400);
  const yearOfEra = adjustedYear - era * 400;
  const adjustedMonth = month + (month > 2 ? -3 : 9);
  const dayOfYear = Math.floor((153 * adjustedMonth + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 +
    Math.floor(yearOfEra / 4) -
    Math.floor(yearOfEra / 100) +
    dayOfYear;
  return era * 146097 + dayOfEra;
}

function parseDateKey(key: string): [number, number, number] | null {
  const match = DATE_KEY_PATTERN.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthDays = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > monthDays[month - 1]) return null;
  return [year, month, day];
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function dayIndexForKey(key: string): number | null {
  const date = parseDateKey(key);
  return date ? daysFromCivil(...date) - EPOCH_OFFSET : null;
}

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && parseDateKey(value) !== null;
}

export function getDateKey(date: Date): string {
  if (!Number.isFinite(date.getTime())) throw new Error('Cannot create a date key from an invalid date');
  const year = date.getFullYear().toString().padStart(4, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function hashDateKey(key: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function packRotation(packs: WordPack[]): WordPack[] {
  return packs.filter((pack) => pack.words.length >= 40);
}

export function dailyThemeForDate(dateKey: string, packs: WordPack[] = DAILY_PACKS): string {
  const dateIndex = dayIndexForKey(dateKey);
  if (dateIndex === null) throw new Error(`Invalid Daily Challenge date key "${dateKey}"`);
  const rotation = packRotation(packs);
  if (rotation.length === 0) throw new Error('No word packs have enough words for Daily Challenge');
  const index = ((dateIndex % rotation.length) + rotation.length) % rotation.length;
  return rotation[index].name;
}

export function dailyWordCount(dateKey: string): number {
  if (dayIndexForKey(dateKey) === null) {
    throw new Error(`Invalid Daily Challenge date key "${dateKey}"`);
  }
  return DAILY_CONFIG.wordCount[0] + (hashDateKey(dateKey) % 3);
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(rng() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function targetWordsForAttempt(pack: WordPack, count: number, rng: () => number): string[] | null {
  const packWords = [...new Set(pack.words.map((word) => word.toUpperCase()))];
  const words = packWords.filter(
    (word) =>
      /^[A-Z]+$/.test(word) &&
      word.length >= DAILY_CONFIG.minLen &&
      word.length <= DAILY_CONFIG.maxLen &&
      [...word].reverse().join('') !== word &&
      !packWords.some(
        (other) =>
          other !== word &&
          (word.includes(other) || word.includes([...other].reverse().join('')))
      )
  );
  const requiredByGroup = [
    { min: DAILY_CONFIG.longLen[0], max: DAILY_CONFIG.longLen[1], count: DAILY_CONFIG.minLongWords },
    {
      min: DAILY_CONFIG.middleLen[0],
      max: DAILY_CONFIG.middleLen[1],
      count: count - DAILY_CONFIG.minLongWords - DAILY_CONFIG.minShortWords,
    },
    { min: DAILY_CONFIG.shortLen[0], max: DAILY_CONFIG.shortLen[1], count: DAILY_CONFIG.minShortWords },
  ].map((group) => ({
    ...group,
    words: shuffled(words.filter((word) => word.length >= group.min && word.length <= group.max), rng),
  }));
  const picked: string[] = [];

  function chooseGroup(groupIndex: number): boolean {
    if (groupIndex === requiredByGroup.length) return true;
    const group = requiredByGroup[groupIndex];
    let chosen = 0;
    function chooseFrom(startIndex: number): boolean {
      if (chosen === group.count) return chooseGroup(groupIndex + 1);
      if (group.words.length - startIndex < group.count - chosen) return false;
      for (let index = startIndex; index < group.words.length; index++) {
        const candidate = group.words[index];
        if (picked.some((word) => word.includes(candidate) || candidate.includes(word))) continue;
        picked.push(candidate);
        chosen++;
        if (chooseFrom(index + 1)) return true;
        chosen--;
        picked.pop();
      }
      return false;
    }
    return chooseFrom(0);
  }

  return chooseGroup(0) ? picked : null;
}

const DIRECTION_VECTORS: Record<Dir, [number, number]> = {
  H: [0, 1],
  V: [1, 0],
  D: [1, 1],
  A: [1, -1],
};

function placeWord(
  grid: string[][],
  word: string,
  rng: () => number
): PlacedWord | null {
  const size = grid.length;
  for (let attempt = 0; attempt < 700; attempt++) {
    const direction = DAILY_CONFIG.dirs[Math.floor(rng() * DAILY_CONFIG.dirs.length)];
    const [baseRow, baseColumn] = DIRECTION_VECTORS[direction];
    const reverse = rng() < DAILY_CONFIG.reverseChance;
    const dr = reverse ? -baseRow : baseRow;
    const dc = reverse ? -baseColumn : baseColumn;
    const span = word.length - 1;
    const rowMin = dr < 0 ? span : 0;
    const rowMax = dr > 0 ? size - 1 - span : size - 1;
    const columnMin = dc < 0 ? span : 0;
    const columnMax = dc > 0 ? size - 1 - span : size - 1;
    const row = rowMin + Math.floor(rng() * (rowMax - rowMin + 1));
    const column = columnMin + Math.floor(rng() * (columnMax - columnMin + 1));

    let fits = true;
    for (let index = 0; index < word.length; index++) {
      const current = grid[row + dr * index][column + dc * index];
      if (current !== '' && current !== word[index]) {
        fits = false;
        break;
      }
    }
    if (!fits) continue;
    for (let index = 0; index < word.length; index++) {
      grid[row + dr * index][column + dc * index] = word[index];
    }
    return {
      word,
      start: { r: row, c: column },
      end: { r: row + dr * span, c: column + dc * span },
    };
  }
  return null;
}

function attemptSeed(hash: number, attempt: number): number {
  return (hash + Math.imul(attempt, 0x9e3779b9)) >>> 0;
}

export function dailyPuzzle(dateKey: string, packs: WordPack[] = DAILY_PACKS): Puzzle {
  const dateIndex = dayIndexForKey(dateKey);
  if (dateIndex === null) throw new Error(`Invalid Daily Challenge date key "${dateKey}"`);
  const rotation = packRotation(packs);
  if (rotation.length === 0) throw new Error('No word packs have enough words for Daily Challenge');
  const packIndex = ((dateIndex % rotation.length) + rotation.length) % rotation.length;
  const pack = rotation[packIndex];
  const hash = hashDateKey(dateKey);
  const count = dailyWordCount(dateKey);

  for (let attempt = 0; attempt < DAILY_CONFIG.generationAttempts; attempt++) {
    const seed = attemptSeed(hash, attempt);
    const rng = mulberry32(seed);
    const picked = targetWordsForAttempt(pack, count, rng);
    if (!picked) continue;

    const grid = Array.from({ length: DAILY_CONFIG.size }, () =>
      Array<string>(DAILY_CONFIG.size).fill('')
    );
    const placed: PlacedWord[] = [];
    for (const word of shuffled(picked, rng).sort((a, b) => b.length - a.length)) {
      const placement = placeWord(grid, word, rng);
      if (!placement) break;
      placed.push(placement);
    }
    if (placed.length !== count) continue;

    for (let row = 0; row < DAILY_CONFIG.size; row++) {
      for (let column = 0; column < DAILY_CONFIG.size; column++) {
        if (grid[row][column] === '') {
          grid[row][column] = String.fromCharCode(65 + Math.floor(rng() * 26));
        }
      }
    }

    if (!isValidDailyGrid(grid, picked, pack)) continue;
    return {
      size: DAILY_CONFIG.size,
      grid,
      words: placed,
      packId: pack.id,
      theme: pack.name,
      seed,
    };
  }
  throw new Error(`Could not build a valid Daily Challenge puzzle for "${dateKey}"`);
}

export function updateStreak<T extends DailyStreakState>(state: T, todayKey: string): T {
  const todayIndex = dayIndexForKey(todayKey);
  if (todayIndex === null) throw new Error(`Invalid Daily Challenge date key "${todayKey}"`);
  if (state.lastDailyCompletedKey) {
    const lastIndex = dayIndexForKey(state.lastDailyCompletedKey);
    if (lastIndex === null) throw new Error('Saved lastDailyCompletedKey is invalid');
    if (todayIndex < lastIndex) return state;
    if (todayIndex === lastIndex) return state;
    const dailyStreak = todayIndex === lastIndex + 1 ? state.dailyStreak + 1 : 1;
    return {
      ...state,
      dailyStreak,
      bestStreak: Math.max(state.bestStreak, dailyStreak),
      lastDailyCompletedKey: todayKey,
    };
  }
  return {
    ...state,
    dailyStreak: 1,
    bestStreak: Math.max(state.bestStreak, 1),
    lastDailyCompletedKey: todayKey,
  };
}

export function visibleStreak(state: DailyStreakState, todayKey: string): number {
  const todayIndex = dayIndexForKey(todayKey);
  if (todayIndex === null) throw new Error(`Invalid Daily Challenge date key "${todayKey}"`);
  if (!state.lastDailyCompletedKey) return 0;
  const lastIndex = dayIndexForKey(state.lastDailyCompletedKey);
  if (lastIndex === null) return 0;
  return lastIndex < todayIndex - 1 ? 0 : state.dailyStreak;
}

export function normalizeDailyProgress(
  value: unknown,
  todayKey?: string
): DailyProgress | null {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (!isDateKey(input.dateKey) || (todayKey !== undefined && input.dateKey !== todayKey)) return null;
  const foundWords = Array.isArray(input.foundWords)
    ? [
        ...new Set(
          input.foundWords.filter(
            (word): word is string => typeof word === 'string' && /^[A-Z]{3,10}$/.test(word)
          )
        ),
      ]
    : [];
  const elapsedMs = nonNegativeInteger(input.elapsedMs);
  const hintsUsed = nonNegativeInteger(input.hintsUsed);
  if (foundWords.length === 0 && elapsedMs === 0 && hintsUsed === 0) return null;
  return {
    dateKey: input.dateKey,
    foundWords,
    elapsedMs,
    hintsUsed,
  };
}

function nonNegativeInteger(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function restoreDailyFoundWords(
  progress: DailyProgress | null,
  puzzle: Puzzle
): PlacedWord[] {
  if (!progress) return [];
  const savedWords = new Set(progress.foundWords);
  return puzzle.words.filter((word) => savedWords.has(word.word));
}

