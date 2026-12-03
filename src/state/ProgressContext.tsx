import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, loadJSON, normalizeSavedProgress, saveJSON, type SavedProgress } from './storage';
import {
  updateCampaignBest,
  updateUnlimitedBest,
  type CompletionMetrics,
} from '../game/scoring';
import {
  addCharges,
  applyHintCost,
  canAfford,
  INITIAL_HINT_CHARGES,
} from '../game/hints';
import {
  getDateKey,
  updateStreak,
  type DailyHistoryEntry,
  type DailyProgress,
} from '../game/daily';

export type Settings = SavedProgress['settings'];
export interface DailyCompletionOutcome {
  firstCompletion: boolean;
  streak: number;
  hintReward: number;
}

const KEY = 'wordhunt:v1';
const DEFAULT: SavedProgress = {
  highestLevel: 1,
  hintCharges: INITIAL_HINT_CHARGES,
  unlimitedSolved: {},
  campaignBests: {},
  unlimitedBests: {},
  dailyStreak: 0,
  bestStreak: 0,
  lastDailyCompletedKey: null,
  dailyHistory: [],
  dailyInProgress: null,
  settings: DEFAULT_SETTINGS,
};

interface Ctx extends SavedProgress {
  ready: boolean;
  completeLevel: (level: number, result: CompletionMetrics) => boolean;
  recordUnlimited: (size: number, result: CompletionMetrics) => boolean;
  saveDailyProgress: (progress: DailyProgress | null) => void;
  recordDailyCompletion: (
    dateKey: string,
    theme: string,
    result: CompletionMetrics & { hintsUsed: number }
  ) => DailyCompletionOutcome;
  spendHint: (cost: number) => boolean;
  grantHintCharges: (amount: number) => void;
  setSetting: (key: 'sound' | 'music' | 'haptics', value: boolean) => void;
  setTheme: (theme: Settings['theme']) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SavedProgress>(DEFAULT);
  const [ready, setReady] = useState(false);
  const hintBalance = useRef(INITIAL_HINT_CHARGES);
  const dataRef = useRef(DEFAULT);

  useEffect(() => {
    let active = true;
    loadJSON<unknown>(KEY).then((saved) => {
      if (!active) return;
      const todayKey = getDateKey(new Date());
      const normalized = normalizeSavedProgress(saved, todayKey);
      dataRef.current = normalized;
      hintBalance.current = normalized.hintCharges;
      setData(normalized);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback((fn: (d: SavedProgress) => SavedProgress) => {
    const previous = dataRef.current;
    const next = fn(previous);
    if (next === previous) return;
    dataRef.current = next;
    setData(next);
    void saveJSON(KEY, next);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...data,
      ready,
      completeLevel: (level, result) => {
        let isNewBest = false;
        update((d) => {
          const current = d.campaignBests[level];
          const nextBest = updateCampaignBest(current, result);
          isNewBest = nextBest.isNewBest;
          const earnsThreeStarHint = result.stars === 3 && (current?.bestStars ?? 0) < 3;
          const nextHintBalance = earnsThreeStarHint
            ? addCharges(hintBalance.current, 1)
            : hintBalance.current;
          if (earnsThreeStarHint) hintBalance.current = nextHintBalance;
          return {
            ...d,
            highestLevel: level >= d.highestLevel ? level + 1 : d.highestLevel,
            hintCharges: nextHintBalance,
            campaignBests: { ...d.campaignBests, [level]: nextBest.best },
          };
        });
        return isNewBest;
      },
      recordUnlimited: (size, result) => {
        let isNewBest = false;
        update((d) => {
          const nextBest = updateUnlimitedBest(d.unlimitedBests[size], result);
          isNewBest = nextBest.isNewBest;
          return {
            ...d,
            unlimitedSolved: {
              ...d.unlimitedSolved,
              [size]: (d.unlimitedSolved[size] ?? 0) + 1,
            },
            unlimitedBests: { ...d.unlimitedBests, [size]: nextBest.best },
          };
        });
        return isNewBest;
      },
      saveDailyProgress: (progress) => {
        update((d) => {
          if (!progress) {
            return d.dailyInProgress === null ? d : { ...d, dailyInProgress: null };
          }
          const alreadyCompleted =
            d.dailyHistory.some((entry) => entry.dateKey === progress.dateKey) ||
            d.lastDailyCompletedKey === progress.dateKey;
          const timeMovedBack =
            d.lastDailyCompletedKey !== null && progress.dateKey < d.lastDailyCompletedKey;
          if (alreadyCompleted || timeMovedBack) return d;
          return { ...d, dailyInProgress: progress };
        });
      },
      recordDailyCompletion: (dateKey, theme, result) => {
        const current = dataRef.current;
        const alreadyCompleted =
          current.dailyHistory.some((entry) => entry.dateKey === dateKey) ||
          current.lastDailyCompletedKey === dateKey;
        const timeMovedBack =
          current.lastDailyCompletedKey !== null && dateKey < current.lastDailyCompletedKey;
        if (alreadyCompleted || timeMovedBack) {
          return {
            firstCompletion: false,
            streak: current.dailyStreak,
            hintReward: 0,
          };
        }

        let outcome: DailyCompletionOutcome = {
          firstCompletion: false,
          streak: current.dailyStreak,
          hintReward: 0,
        };
        update((d) => {
          if (
            d.dailyHistory.some((entry) => entry.dateKey === dateKey) ||
            d.lastDailyCompletedKey === dateKey ||
            (d.lastDailyCompletedKey !== null && dateKey < d.lastDailyCompletedKey)
          ) {
            return d;
          }
          const streakState = updateStreak(d, dateKey);
          const hintReward = 1 + ([7, 30].includes(streakState.dailyStreak) ? 1 : 0);
          const nextHintBalance = addCharges(hintBalance.current, hintReward);
          hintBalance.current = nextHintBalance;
          const entry: DailyHistoryEntry = {
            dateKey,
            theme,
            stars: result.stars,
            timeMs: result.elapsedMs,
            score: result.score,
            hintsUsed: result.hintsUsed,
          };
          outcome = {
            firstCompletion: true,
            streak: streakState.dailyStreak,
            hintReward,
          };
          return {
            ...d,
            ...streakState,
            hintCharges: nextHintBalance,
            dailyHistory: [...d.dailyHistory, entry].slice(-60),
            dailyInProgress: d.dailyInProgress?.dateKey === dateKey ? null : d.dailyInProgress,
          };
        });
        return outcome;
      },
      spendHint: (cost) => {
        if (!canAfford(hintBalance.current, cost)) return false;
        hintBalance.current = applyHintCost(hintBalance.current, cost);
        const nextBalance = hintBalance.current;
        update((d) => ({ ...d, hintCharges: nextBalance }));
        return true;
      },
      grantHintCharges: (amount) => {
        hintBalance.current = addCharges(hintBalance.current, amount);
        const nextBalance = hintBalance.current;
        update((d) => ({ ...d, hintCharges: nextBalance }));
      },
      setSetting: (key, v) => update((d) => ({ ...d, settings: { ...d.settings, [key]: v } })),
      setTheme: (theme) => update((d) => ({ ...d, settings: { ...d.settings, theme } })),
      resetProgress: () => {
        hintBalance.current = INITIAL_HINT_CHARGES;
        update((d) => ({ ...DEFAULT, settings: d.settings }));
      },
    }),
    [data, ready, update]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
