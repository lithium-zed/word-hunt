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

export type Settings = SavedProgress['settings'];

const KEY = 'wordhunt:v1';
const DEFAULT: SavedProgress = {
  highestLevel: 1,
  hintCharges: INITIAL_HINT_CHARGES,
  unlimitedSolved: {},
  campaignBests: {},
  unlimitedBests: {},
  settings: DEFAULT_SETTINGS,
};

interface Ctx extends SavedProgress {
  ready: boolean;
  completeLevel: (level: number, result: CompletionMetrics) => boolean;
  recordUnlimited: (size: number, result: CompletionMetrics) => boolean;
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

  useEffect(() => {
    let active = true;
    loadJSON<unknown>(KEY).then((saved) => {
      if (!active) return;
      const normalized = normalizeSavedProgress(saved);
      hintBalance.current = normalized.hintCharges;
      setData(normalized);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback((fn: (d: SavedProgress) => SavedProgress) => {
    setData((prev) => {
      const next = fn(prev);
      if (next !== prev) saveJSON(KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...data,
      ready,
      completeLevel: (level, result) => {
        const { isNewBest } = updateCampaignBest(data.campaignBests[level], result);
        const earnsThreeStarHint =
          result.stars === 3 && (data.campaignBests[level]?.bestStars ?? 0) < 3;
        const nextHintBalance = earnsThreeStarHint
          ? addCharges(hintBalance.current, 1)
          : hintBalance.current;
        if (earnsThreeStarHint) hintBalance.current = nextHintBalance;
        update((d) => ({
          ...d,
          highestLevel: level >= d.highestLevel ? level + 1 : d.highestLevel,
          hintCharges: nextHintBalance,
          campaignBests: { ...d.campaignBests, [level]: updateCampaignBest(d.campaignBests[level], result).best },
        }));
        return isNewBest;
      },
      recordUnlimited: (size, result) => {
        const { isNewBest } = updateUnlimitedBest(data.unlimitedBests[size], result);
        update((d) => ({
          ...d,
          unlimitedSolved: { ...d.unlimitedSolved, [size]: (d.unlimitedSolved[size] ?? 0) + 1 },
          unlimitedBests: { ...d.unlimitedBests, [size]: updateUnlimitedBest(d.unlimitedBests[size], result).best },
        }));
        return isNewBest;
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
