import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import type { PlacedWord, Puzzle } from '../game/generatePuzzle';
import { FOUND_COLORS } from './GameBoard';
import { useProgress } from '../state/ProgressContext';

interface Props {
  puzzle: Puzzle;
  found: PlacedWord[];
}

export default function WordList({ puzzle, found }: Props) {
  const { palette } = useProgress();
  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: palette.text }]}>WORDS TO FIND</Text>
        <Text style={[styles.counter, { color: palette.muted }]}>{puzzle.words.length - found.length} LEFT</Text>
      </View>
      <View style={styles.wrap}>
        {puzzle.words.map((word) => {
          const foundIndex = found.findIndex((item) => item.word === word.word);
          const done = foundIndex >= 0;
          return (
            <View
              key={word.word}
              style={[
                styles.chip,
                { backgroundColor: done ? FOUND_COLORS[foundIndex % FOUND_COLORS.length] : palette.panel, borderColor: done ? '#10202C' : palette.line },
              ]}
            >
              {done && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              <Text style={[styles.text, { color: done ? '#FFFFFF' : palette.text }]}>{word.word}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 440, paddingHorizontal: 12, gap: 7 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: 'NDS12', fontSize: 10, letterSpacing: 0.7 },
  counter: { fontFamily: 'NDS12', fontSize: 9 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  chip: { minHeight: 26, paddingHorizontal: 7, paddingVertical: 4, borderWidth: 1, borderBottomWidth: 2, borderRadius: 2, flexDirection: 'row', alignItems: 'center', gap: 3 },
  text: { fontFamily: 'NDS12', fontSize: 9 },
});
