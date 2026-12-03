import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import GameBoard from '../components/GameBoard';
import WordList from '../components/WordList';
import Header, { useGoBack } from '../components/Header';
import LevelCompleteModal from '../components/LevelCompleteModal';
import NdsText from '../components/NdsText';
import { LoopingBackground } from '../components/DesignTextures';
import { levelPuzzle, unlimitedPuzzle, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { levelIntro } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';

export default function GameRoute() {
  const params = useLocalSearchParams<{ mode?: string; level?: string; size?: string }>();
  const isFocused = useIsFocused();
  const router = useRouter();
  const goBack = useGoBack();
  const { width, height } = useWindowDimensions();
  const { completeLevel, recordUnlimited, settings } = useProgress();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const mode = params.mode === 'unlimited' ? 'unlimited' : 'campaign';
  const size = Number(params.size) || 5;

  const [level, setLevel] = useState(() => Math.max(1, Number(params.level) || 1));
  const [puzzle, setPuzzle] = useState<Puzzle>(() =>
    mode === 'campaign' ? levelPuzzle(Math.max(1, Number(params.level) || 1)) : unlimitedPuzzle(size)
  );
  const [found, setFound] = useState<PlacedWord[]>([]);
  const [showComplete, setShowComplete] = useState(false);
  const recentPacks = useRef<string[]>([]);
  const counted = useRef(false);

  const boardSize = Math.min(Math.min(width, 430) - 36, height * 0.44, 390);
  const complete = puzzle.words.length > 0 && found.length === puzzle.words.length;
  const progressSegments = puzzle.words.length
    ? Math.ceil((found.length / puzzle.words.length) * 10)
    : 0;

  // Show the "complete" popup shortly after the last word is found.
  useEffect(() => {
    if (!complete) return;
    const t = setTimeout(() => {
      setShowComplete(true);
      playSfx('complete');
    }, 600);
    return () => clearTimeout(t);
  }, [complete]);

  // Save progress once per puzzle.
  useEffect(() => {
    if (!complete || counted.current) return;
    counted.current = true;
    if (mode === 'campaign') completeLevel(level);
    else recordUnlimited(size);
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadNext = () => {
    if (mode === 'campaign') {
      const next = level + 1;
      setLevel(next);
      setPuzzle(levelPuzzle(next));
    } else {
      recentPacks.current = [...recentPacks.current, puzzle.packId].slice(-3);
      setPuzzle(unlimitedPuzzle(size, recentPacks.current));
    }
    setFound([]);
    setShowComplete(false);
    counted.current = false;
  };

  const restartPuzzle = () => {
    setPuzzle(mode === 'campaign' ? levelPuzzle(level) : unlimitedPuzzle(size, recentPacks.current));
    setFound([]);
    setShowComplete(false);
    counted.current = false;
  };

  const title = mode === 'campaign' ? `LEVEL ${level}` : 'UNLIMITED';
  const subtitle = `${puzzle.size} × ${puzzle.size} GRID`;
  const intro = mode === 'campaign' ? levelIntro(level) : null;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <LoopingBackground active={isFocused} opacity={isDark ? 0.06 : 0.18} />
      <Header title={title} subtitle={subtitle} onBack={goBack} onRestart={restartPuzzle} />
      <View style={styles.content}>
        <View className="flex-row items-center justify-between" style={styles.statusRow}>
          <NdsText numberOfLines={1} className="text-nds-9 font-nds-black tracking-nds-label text-[#006699] dark:text-nds-dark-cyan">
            THEME · {puzzle.theme.toUpperCase()}
          </NdsText>
          <NdsText className="text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text">
            {found.length}/{puzzle.words.length} FOUND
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
            onWordFound={(w) => setFound((prev) => [...prev, w])}
            hapticsEnabled={settings.haptics}
          />
        </View>
        <WordList puzzle={puzzle} found={found} />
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
      </View>
      <LevelCompleteModal
        visible={showComplete}
        title={mode === 'campaign' ? `Level ${level} complete!` : 'Puzzle solved!'}
        subtitle={`All ${puzzle.words.length} words found`}
        actions={[
          { title: mode === 'campaign' ? 'Next level →' : 'Next puzzle →', onPress: loadNext },
          { title: mode === 'campaign' ? 'Level map' : 'Change size', onPress: goBack, variant: 'secondary' },
          { title: 'Home', onPress: () => router.dismissTo('/'), variant: 'secondary' },
        ]}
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
  content: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  statusRow: { width: '100%', minHeight: 24, gap: 8 },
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
