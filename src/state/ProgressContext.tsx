import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadJSON, saveJSON } from './storage';

export interface Settings {
  sound: boolean;
  music: boolean;
}

interface Saved {
  highestLevel: number;
  unlimitedSolved: Record<number, number>;
  settings: Settings;
}

const KEY = 'wordhunt:v1';
const DEFAULT: Saved = { highestLevel: 1, unlimitedSolved: {}, settings: { sound: true, music: true } };

interface Ctx extends Saved {
  ready: boolean;
  completeLevel: (level: number) => void;
  recordUnlimited: (size: number) => void;
  setSetting: (key: keyof Settings, value: boolean) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Saved>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadJSON<Saved>(KEY).then((saved) => {
      if (saved) {
        setData({ ...DEFAULT, ...saved, settings: { ...DEFAULT.settings, ...saved.settings } });
      }
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (value: Saved) => Saved) => {
    setData((previous) => {
      const next = fn(previous);
      if (next !== previous) saveJSON(KEY, next);
      return next;
    });
  }, []);

  const completeLevel = useCallback(
    (level: number) => {
      update((current) =>
        level >= current.highestLevel ? { ...current, highestLevel: level + 1 } : current
      );
    },
    [update]
  );
  const recordUnlimited = useCallback(
    (size: number) => {
      update((current) => ({
        ...current,
        unlimitedSolved: {
          ...current.unlimitedSolved,
          [size]: (current.unlimitedSolved[size] ?? 0) + 1,
        },
      }));
    },
    [update]
  );
  const setSetting = useCallback(
    (key: keyof Settings, value: boolean) => {
      update((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
    },
    [update]
  );
  const resetProgress = useCallback(() => {
    update((current) => ({ ...DEFAULT, settings: current.settings }));
  }, [update]);

  const value: Ctx = {
    ...data,
    ready,
    completeLevel,
    recordUnlimited,
    setSetting,
    resetProgress,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside <ProgressProvider>');
  return context;
}
