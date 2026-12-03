import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from './storage';

export interface Settings {
  sound: boolean;
  music: boolean;
  haptics: boolean; // vibration feedback while swiping
  theme: 'light' | 'dark' | 'system';
}

interface Saved {
  highestLevel: number; // highest unlocked campaign level (starts at 1)
  unlimitedSolved: Record<number, number>; // grid size -> puzzles solved
  settings: Settings;
}

const KEY = 'wordhunt:v1';
const DEFAULT: Saved = {
  highestLevel: 1,
  unlimitedSolved: {},
  settings: { sound: true, music: true, haptics: true, theme: 'system' },
};

interface Ctx extends Saved {
  ready: boolean;
  completeLevel: (level: number) => void;
  recordUnlimited: (size: number) => void;
  setSetting: (key: 'sound' | 'music' | 'haptics', value: boolean) => void;
  setTheme: (theme: Settings['theme']) => void;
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

  const update = useCallback((fn: (d: Saved) => Saved) => {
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
      completeLevel: (level) =>
        update((d) => (level >= d.highestLevel ? { ...d, highestLevel: level + 1 } : d)),
      recordUnlimited: (size) =>
        update((d) => ({
          ...d,
          unlimitedSolved: { ...d.unlimitedSolved, [size]: (d.unlimitedSolved[size] ?? 0) + 1 },
        })),
      setSetting: (key, v) => update((d) => ({ ...d, settings: { ...d.settings, [key]: v } })),
      setTheme: (theme) => update((d) => ({ ...d, settings: { ...d.settings, theme } })),
      resetProgress: () => update((d) => ({ ...DEFAULT, settings: d.settings })), // keeps settings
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
