import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurMask, Canvas, Path, Skia } from '@shopify/react-native-skia';
import {
  lineCells,
  matchSelection,
  type Cell,
  type PlacedWord,
  type Puzzle,
} from '../game/generatePuzzle';

interface Props {
  puzzle: Puzzle;
  boardSize: number; // width = height in px
  found: PlacedWord[]; // controlled by parent
  onWordFound: (word: PlacedWord) => void;
}

const FOUND_COLORS = ['#FF6B6B', '#4DABF7', '#51CF66', '#FFD43B', '#CC5DE8', '#FF922B', '#20C997', '#F06595'];
const TRAIL_COLOR = '#FFFFFF';

// Snap the finger position to the nearest of 8 directions from the start cell.
function snapEnd(a: Cell, x: number, y: number, cell: number, size: number): Cell {
  const dx = x - (a.c + 0.5) * cell;
  const dy = y - (a.r + 0.5) * cell;
  if (Math.hypot(dx, dy) < cell * 0.5) return a;
  const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const sc = Math.round(Math.cos((k * Math.PI) / 4));
  const sr = Math.round(Math.sin((k * Math.PI) / 4));
  const diagonal = sc !== 0 && sr !== 0;
  let steps = Math.max(0, Math.round((dx * sc + dy * sr) / (diagonal ? 2 * cell : cell)));
  while (
    steps > 0 &&
    (a.r + sr * steps < 0 || a.r + sr * steps >= size || a.c + sc * steps < 0 || a.c + sc * steps >= size)
  ) {
    steps--;
  }
  return { r: a.r + sr * steps, c: a.c + sc * steps };
}

export default function GameBoard({ puzzle, boardSize, found, onWordFound }: Props) {
  const { size, grid } = puzzle;
  const cell = boardSize / size;
  const [start, setStart] = useState<Cell | null>(null);
  const [end, setEnd] = useState<Cell | null>(null);

  const clampCell = (v: number) => Math.min(size - 1, Math.max(0, Math.floor(v / cell)));

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => {
      const s = { r: clampCell(e.y), c: clampCell(e.x) };
      setStart(s);
      setEnd(s);
    })
    .onUpdate((e) => {
      if (!start) return;
      const next = snapEnd(start, e.x, e.y, cell, size);
      setEnd((prev) => (prev && prev.r === next.r && prev.c === next.c ? prev : next));
    })
    .onFinalize(() => {
      if (start && end) {
        const match = matchSelection(puzzle, start, end);
        if (match && !found.some((f) => f.word === match.word)) onWordFound(match);
      }
      setStart(null);
      setEnd(null);
    });

  const selected = useMemo(() => (start && end ? lineCells(start, end) ?? [] : []), [start, end]);

  const makePath = useCallback(
    (a: Cell, b: Cell) => {
      const path = Skia.PathBuilder.Make();
      path.moveTo((a.c + 0.5) * cell, (a.r + 0.5) * cell);
      path.lineTo((b.c + 0.5) * cell, (b.r + 0.5) * cell);
      return path.detach();
    },
    [cell]
  );

  const foundPaths = useMemo(
    () => found.map((f, i) => ({ path: makePath(f.start, f.end), color: FOUND_COLORS[i % FOUND_COLORS.length] })),
    [found, makePath]
  );
  const trailPath = useMemo(() => (start && end ? makePath(start, end) : null), [start, end, makePath]);

  const isSelected = (r: number, c: number) => selected.some((s) => s.r === r && s.c === c);

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.board, { width: boardSize, height: boardSize }]}>
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          {foundPaths.map((f, i) => (
            <Path key={i} path={f.path} style="stroke" strokeWidth={cell * 0.78} strokeCap="round" color={f.color} opacity={0.55} />
          ))}
          {trailPath && (
            <Path path={trailPath} style="stroke" strokeWidth={cell * 0.78} strokeCap="round" color={TRAIL_COLOR} opacity={0.5}>
              <BlurMask blur={6} style="solid" />
            </Path>
          )}
        </Canvas>
        {grid.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }} pointerEvents="none">
            {row.map((ch, c) => (
              <View key={c} style={{ width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={[styles.letter, { fontSize: cell * 0.5 }, isSelected(r, c) && styles.letterSelected]}>{ch}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  board: { backgroundColor: '#2B2F4A', borderRadius: 16, overflow: 'hidden' },
  letter: { color: '#E9ECFF', fontWeight: '800' },
  letterSelected: { color: '#FFFFFF' },
});
