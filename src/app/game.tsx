import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import GameBoard from '../components/GameBoard';
import WordList from '../components/WordList';
import Header, { useGoBack } from '../components/Header';
import LevelCompleteModal from '../components/LevelCompleteModal';
import NdsText from '../components/NdsText';
import { LoopingBackground } from '../components/DesignTextures';
import Button from '../components/Button';
import { levelPuzzle, unlimitedPuzzle, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { dailyPuzzle, getDateKey, restoreDailyFoundWords } from '../game/daily';
import { boardSizeForViewport } from '../game/boardLayout';
import { calculateParSeconds, calculateScore, calculateStars, formatElapsedTime } from '../game/scoring';
import { canAfford, pickHintWord } from '../game/hints';
import { levelIntro } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';

export default function GameRoute() {
  const params = useLocalSearchParams<{ mode?: string; level?: string; size?: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const { width, height } = useWindowDimensions();
  const {
    completeLevel,
    recordUnlimited,
    saveDailyProgress,
    recordDailyCompletion,
    hintCharges,
    spendHint,
    settings,
    ready,
    dailyHistory,
    dailyInProgress,
  } = useProgress();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const mode =
    params.mode === 'daily'
      ? 'daily'
      : params.mode === 'unlimited'
        ? 'unlimited'
        : 'campaign';
  const size = Number(params.size) || 5;
  const [dailyDateKey] = useState(() => getDateKey(new Date()));

  const [level, setLevel] = useState(() => Math.max(1, Number(params.level) || 1));
  const [puzzle, setPuzzle] = useState<Puzzle>(() =>
    mode === 'daily'
      ? dailyPuzzle(dailyDateKey)
      : mode === 'campaign'
        ? levelPuzzle(Math.max(1, Number(params.level) || 1))
        : unlimitedPuzzle(size)
  );
  const [found, setFound] = useState<PlacedWord[]>([]);
  const [hintedWord, setHintedWord] = useState<PlacedWord | null>(null);
  const [revealedWord, setRevealedWord] = useState<PlacedWord | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [completionResult, setCompletionResult] = useState<{
    stars: number;
    elapsedMs: number;
    score: number;
    isNewBest: boolean;
    dailyStreak?: number;
    hintReward?: number;
  } | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [routeFocused, setRouteFocused] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const recentPacks = useRef<string[]>([]);
  const counted = useRef(false);
  const dailyInitialized = useRef(mode !== 'daily');
  const foundRef = useRef<PlacedWord[]>([]);
  const hintsUsedRef = useRef(0);
  const timerStarted = useRef(false);
  const elapsedMsRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);

  const boardSize = boardSizeForViewport(width, height);
  const complete = puzzle.words.length > 0 && found.length === puzzle.words.length;
  const unfoundWords = useMemo(
    () => puzzle.words.filter((word) => !found.some((item) => item.word === word.word)),
    [found, puzzle.words]
  );
  const canPeek = unfoundWords.length > 0 && canAfford(hintCharges, 1);
  const canReveal = unfoundWords.length > 0 && canAfford(hintCharges, 2);
  const timerRunning = hasStarted && routeFocused && appActive && !showComplete && !complete;
  const progressSegments = puzzle.words.length
    ? Math.floor((found.length / puzzle.words.length) * 10)
    : 0;

  useFocusEffect(
    React.useCallback(() => {
      setRouteFocused(true);
      return () => setRouteFocused(false);
    }, [])
  );

  const readElapsedMs = React.useCallback(() => {
    const startedAt = startedAtRef.current;
    return startedAt === null ? elapsedMsRef.current : elapsedMsRef.current + Date.now() - startedAt;
  }, []);

  const saveDailySnapshot = useCallback(
    (overrides?: { found?: PlacedWord[]; elapsedMs?: number; hintsUsed?: number }) => {
      if (mode !== 'daily') return;
      saveDailyProgress({
        dateKey: dailyDateKey,
        foundWords: (overrides?.found ?? foundRef.current).map((word) => word.word),
        elapsedMs: overrides?.elapsedMs ?? readElapsedMs(),
        hintsUsed: overrides?.hintsUsed ?? hintsUsedRef.current,
      });
    },
    [dailyDateKey, mode, readElapsedMs, saveDailyProgress]
  );

  const pauseTimer = React.useCallback(() => {
    if (startedAtRef.current === null) return;
    const total = readElapsedMs();
    elapsedMsRef.current = total;
    startedAtRef.current = null;
    setElapsedMs(total);
  }, [readElapsedMs]);

  const startTimer = React.useCallback(() => {
    if (timerStarted.current) return;
    timerStarted.current = true;
    elapsedMsRef.current = 0;
    startedAtRef.current =
      appActive && routeFocused && !showComplete && !complete ? Date.now() : null;
    setHasStarted(true);
    setElapsedMs(0);
  }, [appActive, routeFocused, showComplete, complete]);

  const resetTimer = () => {
    timerStarted.current = false;
    elapsedMsRef.current = 0;
    startedAtRef.current = null;
    setHasStarted(false);
    setElapsedMs(0);
    setCompletionResult(null);
    hintsUsedRef.current = 0;
    setHintedWord(null);
    setRevealedWord(null);
  };

  const handleWordFound = useCallback((word: PlacedWord) => {
    if (foundRef.current.some((item) => item.word === word.word)) return;
    const nextFound = [...foundRef.current, word];
    foundRef.current = nextFound;
    setFound(nextFound);
    saveDailySnapshot({ found: nextFound });
  }, [saveDailySnapshot]);
  const clearPeek = useCallback(() => setHintedWord(null), []);

  useEffect(() => {
    if (mode !== 'daily' || !ready || dailyInitialized.current) return;
    const completedToday = dailyHistory.some((entry) => entry.dateKey === dailyDateKey);
    const progress =
      !completedToday && dailyInProgress?.dateKey === dailyDateKey ? dailyInProgress : null;
    const restored = restoreDailyFoundWords(progress, puzzle);
    foundRef.current = restored;
    setFound(restored);
    const restoredElapsedMs = progress?.elapsedMs ?? 0;
    elapsedMsRef.current = restoredElapsedMs;
    startedAtRef.current = null;
    timerStarted.current = restoredElapsedMs > 0;
    setElapsedMs(restoredElapsedMs);
    setHasStarted(restoredElapsedMs > 0);
    hintsUsedRef.current = progress?.hintsUsed ?? 0;
    if (completedToday && dailyInProgress?.dateKey === dailyDateKey) saveDailyProgress(null);
    if (dailyInProgress && dailyInProgress.dateKey !== dailyDateKey) saveDailyProgress(null);
    dailyInitialized.current = true;
  }, [
    dailyDateKey,
    dailyHistory,
    dailyInProgress,
    mode,
    puzzle,
    ready,
    saveDailyProgress,
  ]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        saveDailySnapshot({ elapsedMs: readElapsedMs() });
        pauseTimer();
      }
      setAppActive(state === 'active');
    });
    return () => subscription.remove();
  }, [pauseTimer, readElapsedMs, saveDailySnapshot]);

  useEffect(() => {
    if (mode === 'daily' && !routeFocused) saveDailySnapshot();
  }, [mode, routeFocused, saveDailySnapshot]);

  const peekHint = () => {
    const word = pickHintWord(unfoundWords, Math.random);
    if (!word) {
      playSfx('locked');
      return;
    }
    if (hintedWord?.word === word.word) return;
    if (!spendHint(1)) {
      playSfx('locked');
      return;
    }
    playSfx('tap');
    hintsUsedRef.current += 1;
    saveDailySnapshot({ hintsUsed: hintsUsedRef.current });
    setHintedWord(word);
  };

  const revealHint = () => {
    const word = pickHintWord(unfoundWords, Math.random);
    if (!word) {
      playSfx('locked');
      return;
    }
    if (!spendHint(2)) {
      playSfx('locked');
      return;
    }
    playSfx('tap');
    hintsUsedRef.current += 1;
    saveDailySnapshot({ hintsUsed: hintsUsedRef.current });
    setRevealedWord(word);
  };

  useEffect(() => {
    if (!timerRunning) {
      pauseTimer();
      return;
    }
    if (startedAtRef.current === null) startedAtRef.current = Date.now();
    const interval = setInterval(() => setElapsedMs(readElapsedMs()), 250);
    return () => clearInterval(interval);
  }, [timerRunning, pauseTimer, readElapsedMs]);

  // Show the "complete" popup shortly after the last word is found.
  useEffect(() => {
    if (!complete) return;
    const t = setTimeout(() => {
      setShowComplete(true);
      playSfx('complete');
    }, 600);
    return () => clearTimeout(t);
  }, [complete]);

  // Capture the clock at the final found word and persist this puzzle's result once.
  useEffect(() => {
    if (!complete || counted.current) return;
    if (mode === 'daily' && !ready) return;
    counted.current = true;
    const finalElapsedMs = readElapsedMs();
    elapsedMsRef.current = finalElapsedMs;
    startedAtRef.current = null;
    const finalHintsUsed = hintsUsedRef.current;
    const parSeconds = calculateParSeconds(puzzle.words.length, puzzle.size, mode);
    const stars = calculateStars(finalHintsUsed, finalElapsedMs, parSeconds);
    const score = calculateScore(
      puzzle.words,
      finalElapsedMs / 1000,
      finalHintsUsed,
      parSeconds,
      mode === 'daily'
    );
    const result = { stars, elapsedMs: finalElapsedMs, score };
    if (mode === 'campaign') {
      setCompletionResult({ ...result, isNewBest: completeLevel(level, result) });
    } else if (mode === 'unlimited') {
      setCompletionResult({ ...result, isNewBest: recordUnlimited(size, result) });
    } else {
      const dailyOutcome = recordDailyCompletion(dailyDateKey, puzzle.theme, {
        ...result,
        hintsUsed: finalHintsUsed,
      });
      setCompletionResult({
        ...result,
        isNewBest: false,
        dailyStreak: dailyOutcome.streak,
        hintReward: dailyOutcome.hintReward,
      });
    }
  }, [
    complete,
    completeLevel,
    dailyDateKey,
    level,
    mode,
    puzzle,
    readElapsedMs,
    ready,
    recordDailyCompletion,
    recordUnlimited,
    size,
  ]);

  const loadNext = () => {
    if (mode === 'daily') return;
    if (mode === 'campaign') {
      const next = level + 1;
      setLevel(next);
      setPuzzle(levelPuzzle(next));
    } else {
      recentPacks.current = [...recentPacks.current, puzzle.packId].slice(-3);
      setPuzzle(unlimitedPuzzle(size, recentPacks.current));
    }
    foundRef.current = [];
    setFound([]);
    setShowComplete(false);
    resetTimer();
    counted.current = false;
  };

  const restartPuzzle = () => {
    setPuzzle(
      mode === 'daily'
        ? dailyPuzzle(dailyDateKey)
        : mode === 'campaign'
          ? levelPuzzle(level)
          : unlimitedPuzzle(size, recentPacks.current)
    );
    foundRef.current = [];
    setFound([]);
    setShowComplete(false);
    resetTimer();
    counted.current = false;
    saveDailySnapshot({ found: [], elapsedMs: 0, hintsUsed: 0 });
  };

  const title =
    mode === 'campaign' ? `LEVEL ${level}` : mode === 'daily' ? 'Daily Challenge' : 'UNLIMITED';
  const subtitle = `${puzzle.size} × ${puzzle.size} GRID`;
  const intro = mode === 'campaign' ? levelIntro(level) : null;
  const completionSubtitle =
    mode === 'daily'
      ? completionResult?.hintReward
        ? `Streak ${completionResult.dailyStreak ?? 0} · +${completionResult.hintReward} hint${completionResult.hintReward === 1 ? '' : 's'} earned`
        : `Streak ${completionResult?.dailyStreak ?? 0} · No new reward`
      : `All ${puzzle.words.length} words found`;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <LoopingBackground opacity={isDark ? 0.06 : 0.18} />
      <Header title={title} subtitle={subtitle} onBack={goBack} onRestart={restartPuzzle} />
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <NdsText
          className="text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text"
          accessibilityLabel={`Elapsed time ${formatElapsedTime(elapsedMs)}`}
        >
          {formatElapsedTime(elapsedMs)}
        </NdsText>
        <View className="flex-row items-center justify-between" style={styles.statusRow}>
          <NdsText numberOfLines={1} className="text-nds-9 font-nds-black tracking-nds-label text-[#006699] dark:text-nds-dark-cyan">
            {mode === 'daily' ? `Theme: ${puzzle.theme.toUpperCase()}` : `THEME · ${puzzle.theme.toUpperCase()}`}
          </NdsText>
          <NdsText className="text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text">
            {mode === 'daily'
              ? `Found ${found.length} / ${puzzle.words.length}`
              : `${found.length}/${puzzle.words.length} FOUND`}
          </NdsText>
        </View>
        <View
          className="flex-row"
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityLabel={`${found.length} of ${puzzle.words.length} words found`}
          accessibilityValue={{ min: 0, max: puzzle.words.length, now: found.length }}
        >
          {Array.from({ length: 10 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.progressSegment,
                index < progressSegments ? styles.progressSegmentFilled : styles.progressSegmentEmpty,
              ]}
            />
          ))}
        </View>
        {intro && (
          <View style={[styles.intro, isDark && styles.introDark]}>
            <NdsText className="text-center text-nds-8 font-nds-black tracking-nds-label text-[#087485]">
              {intro.toUpperCase()}
            </NdsText>
          </View>
        )}

        <View style={[styles.boardFrame, isDark && styles.boardFrameDark]}>
          <GameBoard
            puzzle={puzzle}
            boardSize={boardSize}
            found={found}
            onWordFound={handleWordFound}
            onBoardTouch={startTimer}
            onSelectionRelease={clearPeek}
            hintedWord={hintedWord}
            revealedWord={revealedWord}
            missShortSelections={mode === 'daily'}
            hapticsEnabled={settings.haptics}
          />
        </View>
        <WordList puzzle={puzzle} found={found} showOnlyFound={mode === 'daily'} />
        <View className="flex-row items-center" style={styles.hintControls}>
          <View style={styles.hintButtonSlot}>
            <Button
              title="Peek · 1"
              onPress={peekHint}
              disabled={!canPeek}
              onDisabledPress={() => playSfx('locked')}
              sfx={null}
              style={styles.hintButton}
            />
          </View>
          <View style={styles.hintButtonSlot}>
            <Button
              title="Reveal · 2"
              onPress={revealHint}
              disabled={!canReveal}
              onDisabledPress={() => playSfx('locked')}
              sfx={null}
              style={styles.hintButton}
            />
          </View>
          <NdsText
            className="text-center text-nds-8 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text"
            accessibilityLabel={`${hintCharges} hint charges`}
          >
            HINTS {hintCharges}
          </NdsText>
        </View>
        <View className="flex-row items-center" style={[styles.tip, isDark && styles.tipDark]}>
          <Lightbulb size={17} color="#b27602" />
          <View style={styles.tipCopy}>
            <NdsText className="text-nds-9 font-nds-black text-nds-text dark:text-nds-dark-text">
              Trace in any direction
            </NdsText>
            <NdsText className="text-nds-7 text-nds-muted dark:text-nds-dark-muted">
              Words can be horizontal, vertical, or diagonal
            </NdsText>
          </View>
        </View>
      </ScrollView>
      <LevelCompleteModal
        visible={showComplete}
        title={
          mode === 'campaign'
            ? `Level ${level} complete!`
            : mode === 'daily'
              ? 'Daily complete!'
              : 'Puzzle solved!'
        }
        subtitle={completionSubtitle}
        stars={completionResult?.stars}
        time={completionResult ? formatElapsedTime(completionResult.elapsedMs) : undefined}
        score={completionResult?.score}
        isNewBest={completionResult?.isNewBest}
        actions={
          mode === 'daily'
            ? [{ title: 'Home', onPress: () => router.dismissTo('/'), variant: 'secondary' }]
            : [
                { title: mode === 'campaign' ? 'Next level →' : 'Next puzzle →', onPress: loadNext },
                {
                  title: mode === 'campaign' ? 'Level map' : 'Change size',
                  onPress: goBack,
                  variant: 'secondary',
                },
                { title: 'Home', onPress: () => router.dismissTo('/'), variant: 'secondary' },
              ]
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  contentScroll: { flex: 1, width: '100%' },
  content: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  statusRow: { width: '100%', minHeight: 24, gap: 8 },
  hintControls: { width: '100%', gap: 6 },
  hintButtonSlot: { flex: 1, minWidth: 0 },
  hintButton: { width: '100%', minWidth: 0 },
  progressTrack: {
    width: '100%',
    height: 11,
    gap: 2,
    padding: 2,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#4a4a4a',
  },
  progressSegment: { flex: 1, height: '100%', borderWidth: 1 },
  progressSegmentFilled: { backgroundColor: '#31bdf2', borderColor: '#087687' },
  progressSegmentEmpty: { backgroundColor: '#e1e1e1', borderColor: '#b8b8b8' },
  boardFrame: {
    padding: 5,
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  boardFrameDark: {
    backgroundColor: '#24282c',
    borderColor: '#858585',
    shadowColor: '#050505',
  },
  intro: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#dffbfc',
    borderWidth: 1,
    borderColor: '#87cbd2',
    borderRadius: 2,
  },
  introDark: { backgroundColor: '#17242b', borderColor: '#087485' },
  tip: {
    width: '100%',
    minHeight: 42,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 8,
    backgroundColor: '#fbf2da',
    borderWidth: 2,
    borderColor: '#b27602',
    borderRadius: 2,
  },
  tipDark: { backgroundColor: '#282419', borderColor: '#b27602' },
  tipCopy: { flex: 1, gap: 1 },
});
