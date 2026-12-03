import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Lightbulb, RefreshCw } from 'lucide-react-native';
import GameBoard from '../components/GameBoard';
import WordList from '../components/WordList';
import { useGoBack } from '../components/Header';
import { PanelTexture } from '../components/SurfaceTextures';
import LevelCompleteModal from '../components/LevelCompleteModal';
import { levelPuzzle, unlimitedPuzzle, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { levelIntro } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';

export default function GameRoute() {
  const params = useLocalSearchParams<{ mode?: string; level?: string; size?: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const { width, height } = useWindowDimensions();
  const { completeLevel, recordUnlimited, settings, palette } = useProgress();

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

  const boardSize = Math.max(220, Math.min(width - 48, height * 0.43, 420));
  const complete = puzzle.words.length > 0 && found.length === puzzle.words.length;

  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(() => {
      setShowComplete(true);
      playSfx('complete');
    }, 600);
    return () => clearTimeout(timer);
  }, [complete]);

  useEffect(() => {
    if (!complete || counted.current) return;
    counted.current = true;
    if (mode === 'campaign') completeLevel(level);
    else recordUnlimited(size);
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadNext = () => {
    let nextPuzzle: Puzzle;
    if (mode === 'campaign') {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      nextPuzzle = levelPuzzle(nextLevel);
    } else {
      recentPacks.current = [...recentPacks.current, puzzle.packId].slice(-3);
      nextPuzzle = unlimitedPuzzle(size, recentPacks.current);
    }
    setPuzzle(nextPuzzle);
    setFound([]);
    setShowComplete(false);
    counted.current = false;
  };

  const restart = () => {
    setFound([]);
    setShowComplete(false);
    counted.current = false;
    playSfx('back');
  };

  const intro = mode === 'campaign' ? levelIntro(level) : null;
  const title = mode === 'campaign' ? `LEVEL ${level}` : 'UNLIMITED';

  return (
    <SafeAreaView style={styles.screen}>
      <View style={[styles.header, { backgroundColor: palette.accent, borderBottomColor: palette.dark }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            playSfx('back');
            goBack();
          }}
          style={({ pressed }) => [
            styles.headerButton,
            { backgroundColor: palette.panel, borderColor: palette.dark },
            pressed && styles.pressed,
          ]}
        >
          <ArrowLeft size={20} color={palette.dark} strokeWidth={2.7} />
        </Pressable>
        <View style={styles.headerTitle}>
          <Text style={[styles.modeTitle, { color: palette.dark }]}>{title}</Text>
          <Text style={[styles.sizeTitle, { color: palette.dark }]}>{puzzle.size} × {puzzle.size}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Restart puzzle"
          onPress={restart}
          style={({ pressed }) => [
            styles.headerButton,
            { backgroundColor: palette.panel, borderColor: palette.dark },
            pressed && styles.pressed,
          ]}
        >
          <RefreshCw size={18} color={palette.dark} strokeWidth={2.7} />
        </Pressable>
      </View>
      <View style={styles.content}>
        <View style={styles.progress}>
          <PanelTexture isDark={palette.isDark} opacity={0.2} />
          <View style={styles.progressCopy}>
            <Text style={[styles.topic, { color: palette.text }]}>{puzzle.theme.toUpperCase()}</Text>
            <Text style={[styles.counter, { color: palette.text }]} accessibilityLiveRegion="polite">
              {found.length} / {puzzle.words.length}
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: palette.panel, borderColor: palette.dark }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(3, (found.length / puzzle.words.length) * 100)}%`, backgroundColor: palette.accent },
              ]}
            />
          </View>
        </View>
        {intro && (
          <Text style={[styles.intro, { color: palette.text, backgroundColor: palette.panel, borderColor: '#F2BD42' }]}>
            {intro.toUpperCase()}
          </Text>
        )}

        <GameBoard
          puzzle={puzzle}
          boardSize={boardSize}
          found={found}
          onWordFound={(word) => setFound((previous) => [...previous, word])}
          hapticsEnabled={settings.haptics}
        />
        <WordList puzzle={puzzle} found={found} />
        <View style={[styles.tip, { backgroundColor: palette.panel, borderColor: palette.line }]}>
          <Lightbulb size={17} color="#C28713" />
          <View style={styles.tipCopy}>
            <Text style={[styles.tipTitle, { color: palette.text }]}>TRACE IN ANY DIRECTION</Text>
            <Text style={[styles.tipDetail, { color: palette.muted }]}>Words can be horizontal, vertical, or diagonal</Text>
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
  screen: { flex: 1, alignItems: 'center' },
  header: {
    width: '100%',
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderBottomWidth: 3,
  },
  headerButton: { width: 40, height: 36, borderWidth: 2, borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  headerTitle: { alignItems: 'center', flex: 1 },
  modeTitle: { fontFamily: 'NDS12', fontSize: 10, letterSpacing: 0.8 },
  sizeTitle: { fontFamily: 'NDS12', fontSize: 14, marginTop: 1 },
  content: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8 },
  progress: { width: '100%', maxWidth: 440, paddingHorizontal: 16, gap: 5, overflow: 'hidden' },
  progressCopy: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topic: { fontFamily: 'NDS12', fontSize: 11, letterSpacing: 0.7 },
  counter: { fontFamily: 'NDS12', fontSize: 10 },
  progressTrack: { height: 10, borderWidth: 1, padding: 2 },
  progressFill: { height: '100%' },
  intro: { fontFamily: 'NDS12', fontSize: 9, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  tip: { width: '92%', maxWidth: 440, minHeight: 42, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipCopy: { flex: 1 },
  tipTitle: { fontFamily: 'NDS12', fontSize: 9 },
  tipDetail: { fontFamily: 'NDS12', fontSize: 8, marginTop: 2 },
});
