import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { PlacedWord, Puzzle } from '../game/generatePuzzle';

interface Props {
  puzzle: Puzzle;
  found: PlacedWord[];
}

export default function WordList({ puzzle, found }: Props) {
  return (
    <View style={styles.wrap}>
      {puzzle.words.map((w) => {
        const done = found.some((f) => f.word === w.word);
        return (
          <View key={w.word} style={[styles.chip, done && styles.chipDone]}>
            <Text style={[styles.text, done && styles.textDone]}>{w.word}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#3A3F63' },
  chipDone: { backgroundColor: '#1F5F3A' },
  text: { color: '#E9ECFF', fontWeight: '700', letterSpacing: 1 },
  textDone: { textDecorationLine: 'line-through', opacity: 0.7 },
});
