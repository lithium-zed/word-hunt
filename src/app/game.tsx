import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import GameBoard from '../components/GameBoard';
import WordList from '../components/WordList';
import Header, { useGoBack } from '../components/Header';
import LevelCompleteModal from '../components/LevelCompleteModal';
import { levelPuzzle, unlimitedPuzzle, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { levelIntro } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';
import { colors } from '../theme';

export default function GameRoute() {
  const params = useLocalSearchParams<{ mode?: string; level?: string; size?: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const { width } = useWindowDimensions();
  const { completeLevel, recordUnlimited, settings } = useProgress();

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

  const boardSize = Math.min(width - 32, 440);
  const complete = puzzle.words.length > 0 && found.length === puzzle.words.length;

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

  const title = mode === 'campaign' ? `Level ${level}` : `Unlimited · ${size}×${size}`;
  const intro = mode === 'campaign' ? levelIntro(level) : null;

  return (
    <SafeAreaView style={styles.screen}>
      <Header title={title} />
      <Text style={styles.theme}>
        {puzzle.theme} · {found.length}/{puzzle.words.length}
      </Text>
      {intro && <Text style={styles.intro}>{intro}</Text>}

      <GameBoard
        puzzle={puzzle}
        boardSize={boardSize}
        found={found}
        onWordFound={(w) => setFound((prev) => [...prev, w])}
        hapticsEnabled={settings.haptics}
      />
      <WordList puzzle={puzzle} found={found} />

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
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', gap: 14 },
  theme: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  intro: {
    color: colors.dark,
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    fontWeight: '800',
    overflow: 'hidden',
    textAlign: 'center',
  },
});
