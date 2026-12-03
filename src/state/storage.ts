import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CampaignBest, UnlimitedBest } from '../game/scoring';
import { INITIAL_HINT_CHARGES, MAX_HINT_CHARGES } from '../game/hints';
import {
  isDateKey,
  normalizeDailyProgress,
  type DailyHistoryEntry,
  type DailyProgress,
} from '../game/daily';

export interface SavedSettings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface SavedProgress {
  highestLevel: number;
  hintCharges: number;
  unlimitedSolved: Record<number, number>;
  campaignBests: Record<number, CampaignBest>;
  unlimitedBests: Record<number, UnlimitedBest>;
  dailyStreak: number;
  bestStreak: number;
  lastDailyCompletedKey: string | null;
  dailyHistory: DailyHistoryEntry[];
  dailyInProgress: DailyProgress | null;
  settings: SavedSettings;
}

export const DEFAULT_SETTINGS: SavedSettings = {
  sound: true,
  music: true,
  haptics: true,
  theme: 'system',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function nonNegativeInteger(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function normalizeCountMap(value: unknown): Record<number, number> {
  if (!isRecord(value)) return {};
  const result: Record<number, number> = {};
  for (const [key, count] of Object.entries(value)) {
    const size = Number(key);
    if (Number.isInteger(size) && size >= 5 && size <= 10) {
      result[size] = nonNegativeInteger(count);
    }
  }
  return result;
}

function normalizeCampaignBests(value: unknown): Record<number, CampaignBest> {
  if (!isRecord(value)) return {};
  const result: Record<number, CampaignBest> = {};
  for (const [key, record] of Object.entries(value)) {
    const level = Number(key);
    if (!Number.isInteger(level) || level < 1 || !isRecord(record)) continue;
    result[level] = {
      bestStars: Math.min(3, nonNegativeInteger(record.bestStars)),
      bestTimeMs: nonNegativeInteger(record.bestTimeMs),
      bestScore: nonNegativeInteger(record.bestScore),
    };
  }
  return result;
}

function normalizeUnlimitedBests(value: unknown): Record<number, UnlimitedBest> {
  if (!isRecord(value)) return {};
  const result: Record<number, UnlimitedBest> = {};
  for (const [key, record] of Object.entries(value)) {
    const size = Number(key);
    if (!Number.isInteger(size) || size < 5 || size > 10 || !isRecord(record)) continue;
    result[size] = {
      bestTimeMs: nonNegativeInteger(record.bestTimeMs),
      bestScore: nonNegativeInteger(record.bestScore),
    };
  }
  return result;
}

function normalizeDailyHistory(value: unknown): DailyHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => isRecord(entry))
    .filter(
      (entry) =>
        isDateKey(entry.dateKey) &&
        typeof entry.theme === 'string' &&
        typeof entry.stars === 'number' &&
        Number.isInteger(entry.stars) &&
        entry.stars >= 1 &&
        entry.stars <= 3
    )
    .map((entry) => ({
      dateKey: entry.dateKey as string,
      theme: entry.theme as string,
      stars: entry.stars as number,
      timeMs: nonNegativeInteger(entry.timeMs),
      score: nonNegativeInteger(entry.score),
      hintsUsed: nonNegativeInteger(entry.hintsUsed),
    }))
    .slice(-60);
}

export function normalizeSavedProgress(value: unknown, todayKey?: string): SavedProgress {
  const saved = isRecord(value) ? value : {};
  const settings = isRecord(saved.settings) ? saved.settings : {};
  return {
    highestLevel: Math.max(1, nonNegativeInteger(saved.highestLevel, 1)),
    hintCharges: Math.min(
      MAX_HINT_CHARGES,
      nonNegativeInteger(saved.hintCharges, INITIAL_HINT_CHARGES)
    ),
    unlimitedSolved: normalizeCountMap(saved.unlimitedSolved),
    campaignBests: normalizeCampaignBests(saved.campaignBests),
    unlimitedBests: normalizeUnlimitedBests(saved.unlimitedBests),
    dailyStreak: nonNegativeInteger(saved.dailyStreak),
    bestStreak: nonNegativeInteger(saved.bestStreak),
    lastDailyCompletedKey: isDateKey(saved.lastDailyCompletedKey)
      ? saved.lastDailyCompletedKey
      : null,
    dailyHistory: normalizeDailyHistory(saved.dailyHistory),
    dailyInProgress: normalizeDailyProgress(saved.dailyInProgress, todayKey),
    settings: {
      sound: typeof settings.sound === 'boolean' ? settings.sound : DEFAULT_SETTINGS.sound,
      music: typeof settings.music === 'boolean' ? settings.music : DEFAULT_SETTINGS.music,
      haptics: typeof settings.haptics === 'boolean' ? settings.haptics : DEFAULT_SETTINGS.haptics,
      theme:
        settings.theme === 'light' || settings.theme === 'dark' || settings.theme === 'system'
          ? settings.theme
          : DEFAULT_SETTINGS.theme,
    },
  };
}

export async function loadJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (error) {
    console.warn(`Unable to load saved data for "${key}"`, error);
    return null;
  }
}

export async function saveJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Unable to save data for "${key}"`, error);
  }
}
