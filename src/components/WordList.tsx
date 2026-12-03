import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import type { PlacedWord, Puzzle } from '../game/generatePuzzle';
import NdsText from './NdsText';
import { colors } from '../theme';

interface Props {
  puzzle: Puzzle;
  found: PlacedWord[];
  showOnlyFound?: boolean;
}

export default function WordList({ puzzle, found, showOnlyFound = false }: Props) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const words = showOnlyFound
    ? puzzle.words.filter((word) => found.some((item) => item.word === word.word))
    : puzzle.words;
  const chips = words.map((w) => {
    const foundIndex = found.findIndex((f) => f.word === w.word);
    const done = foundIndex >= 0;
    const marker = MARKERS[foundIndex % MARKERS.length];
    return (
      <View
        key={w.word}
        className="flex-row items-center"
        style={[
          styles.chip,
          isDark && styles.chipDark,
          done && { backgroundColor: marker, borderColor: '#111111' },
        ]}
        accessibilityLabel={`${w.word}${done ? ', found' : ''}`}
      >
        {done && <Check size={12} color="#ffffff" strokeWidth={3} />}
        <NdsText
          className={done ? 'text-white' : 'text-nds-text dark:text-nds-dark-text'}
          style={[styles.text, done && styles.textDone]}
        >
          {w.word}
        </NdsText>
      </View>
    );
  });

  return (
    <View style={styles.wrap}>
      <View className="flex-row items-center justify-between" style={styles.titleRow}>
        <NdsText className="text-nds-9 font-nds-black tracking-nds-spaced text-nds-text dark:text-nds-dark-text">
          {showOnlyFound ? 'FOUND WORDS' : 'WORDS TO FIND'}
        </NdsText>
        {!showOnlyFound ? (
          <NdsText className="text-nds-8 font-nds-black tracking-nds-label text-nds-muted dark:text-nds-dark-muted">
            {puzzle.words.length - found.length} LEFT
          </NdsText>
        ) : null}
      </View>
      {showOnlyFound ? (
        <View
          style={[styles.dailyChips, styles.dailyChipsWrap]}
          accessibilityLabel="Found words"
        >
          {chips}
        </View>
      ) : (
        <View style={styles.chips}>{chips}</View>
      )}
    </View>
  );
}

const MARKERS = [
  colors.markerPink,
  colors.markerGold,
  colors.markerViolet,
  colors.markerGreen,
  colors.markerOrange,
  colors.markerBlue,
];

const styles = StyleSheet.create({
  wrap: { width: '100%', paddingHorizontal: 12 },
  titleRow: { marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  dailyChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dailyChipsWrap: { width: '100%', minHeight: 29 },
  chip: {
    minHeight: 29,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 4,
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 2,
    backgroundColor: '#ffffff',
    shadowColor: '#888888',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  chipDark: {
    backgroundColor: '#2c3135',
    borderColor: '#858585',
    shadowColor: '#050505',
  },
  text: { fontWeight: '900', letterSpacing: 0.5 },
  textDone: { color: '#ffffff' },
});
