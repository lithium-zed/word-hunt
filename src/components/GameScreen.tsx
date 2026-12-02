import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import GameBoard from './GameBoard';
import WordList from './WordList';
import { levelPuzzle, type PlacedWord } from '../game/generatePuzzle';

export default function GameScreen() {
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width - 32, 440);
  const [level, setLevel] = useState(1);
  const puzzle = useMemo(() => levelPuzzle(level), [level]);
  const [foundByLevel, setFoundByLevel] = useState<Record<number, PlacedWord[]>>({});
  const found = foundByLevel[level] ?? [];

  const complete = found.length === puzzle.words.length;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Level {level}</Text>
      <Text style={styles.theme}>{puzzle.theme}</Text>
      <GameBoard
        puzzle={puzzle}
        boardSize={boardSize}
        found={found}
        onWordFound={(w) =>
          setFoundByLevel((prev) => ({
            ...prev,
            [level]: [...(prev[level] ?? []), w],
          }))
        }
      />
      <WordList puzzle={puzzle} found={found} />
      {complete && (
        <Pressable style={styles.next} onPress={() => setLevel((l) => l + 1)}>
          <Text style={styles.nextText}>Next level →</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#1B1D33', alignItems: 'center', justifyContent: 'center', gap: 16 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '900' },
  theme: { color: '#9FA6D9', fontSize: 16, marginTop: -12 },
  next: { backgroundColor: '#4DABF7', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999 },
  nextText: { color: '#0B1020', fontWeight: '800', fontSize: 16 },
});
