import React, { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useDerivedValue, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Canvas, Path, Rect, Skia, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { playFound, playSfx, playTick } from '../audio/sound';
import { lineCells, matchSelection, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { useProgress } from '../state/ProgressContext';

interface Props {
  puzzle: Puzzle;
  boardSize: number;
  found: PlacedWord[];
  onWordFound: (word: PlacedWord) => void;
  hapticsEnabled?: boolean;
}

export const FOUND_COLORS = ['#e9537f', '#f2bd42', '#a85cc7', '#32b98a', '#ec7b3b', '#469bd8'];
const TRAIL_COLOR = '#31c7f5';

function snapEnd(ar: number, ac: number, x: number, y: number, cell: number, size: number) {
  'worklet';
  const dx = x - (ac + 0.5) * cell;
  const dy = y - (ar + 0.5) * cell;
  if (Math.hypot(dx, dy) < cell * 0.5) return { r: ar, c: ac };
  const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const sc = Math.round(Math.cos((k * Math.PI) / 4));
  const sr = Math.round(Math.sin((k * Math.PI) / 4));
  const diagonal = sc !== 0 && sr !== 0;
  let steps = Math.max(0, Math.round((dx * sc + dy * sr) / (diagonal ? 2 * cell : cell)));
  while (
    steps > 0 &&
    (ar + sr * steps < 0 || ar + sr * steps >= size || ac + sc * steps < 0 || ac + sc * steps >= size)
  ) {
    steps--;
  }
  return { r: ar + sr * steps, c: ac + sc * steps };
}

function SelectionCell({
  row,
  column,
  letter,
  cell,
  inset,
  font,
  startR,
  startC,
  endR,
  endC,
  opacity,
}: {
  row: number;
  column: number;
  letter: string;
  cell: number;
  inset: number;
  font: NonNullable<ReturnType<typeof useFont>>;
  startR: SharedValue<number>;
  startC: SharedValue<number>;
  endR: SharedValue<number>;
  endC: SharedValue<number>;
  opacity: SharedValue<number>;
}) {
  const selectedOpacity = useDerivedValue(() => {
    const dr = endR.value - startR.value;
    const dc = endC.value - startC.value;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    if (steps === 0) return row === startR.value && column === startC.value ? opacity.value : 0;
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return 0;
    const stepR = Math.sign(dr);
    const stepC = Math.sign(dc);
    for (let i = 0; i <= steps; i++) {
      if (startR.value + stepR * i === row && startC.value + stepC * i === column) return opacity.value;
    }
    return 0;
  });
  const fontSize = cell * 0.5;
  const textWidth = font.measureText(letter).width;

  return (
    <>
      <Rect
        x={inset + column * cell + 1}
        y={inset + row * cell + 1}
        width={cell - 2}
        height={cell - 2}
        color={TRAIL_COLOR}
        opacity={selectedOpacity}
      />
      <SkiaText
        x={inset + (column + 0.5) * cell - textWidth / 2}
        y={inset + (row + 0.5) * cell + fontSize * 0.35}
        text={letter}
        font={font}
        color="#FFFFFF"
        opacity={selectedOpacity}
      />
    </>
  );
}

export default function GameBoard({ puzzle, boardSize, found, onWordFound, hapticsEnabled = true }: Props) {
  const { size, grid } = puzzle;
  const { palette } = useProgress();
  const reducedMotion = useReducedMotion();
  const inset = 5;
  const cell = (boardSize - inset * 2) / size;
  const font = useFont(require('../../assets/fonts/nds12/NDS12.ttf'), cell * 0.5);
  const startR = useSharedValue(0);
  const startC = useSharedValue(0);
  const endR = useSharedValue(0);
  const endC = useSharedValue(0);
  const trailOpacity = useSharedValue(0);

  const tick = useCallback((length: number) => {
    playTick(length);
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const finish = useCallback((r0: number, c0: number, r1: number, c1: number) => {
    const match = matchSelection(puzzle, { r: r0, c: c0 }, { r: r1, c: c1 });
    const length = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
    if (match && !found.some((f) => f.word === match.word)) {
      playFound(found.length);
      if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onWordFound(match);
    } else if (!match && length >= 3) {
      playSfx('miss');
    }
  }, [puzzle, found, hapticsEnabled, onWordFound]);

  /* eslint-disable react-hooks/immutability */
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin((e) => {
          const r = Math.min(size - 1, Math.max(0, Math.floor((e.y - inset) / cell)));
          const c = Math.min(size - 1, Math.max(0, Math.floor((e.x - inset) / cell)));
          startR.value = r;
          startC.value = c;
          endR.value = r;
          endC.value = c;
          trailOpacity.value = reducedMotion ? 1 : withTiming(1, { duration: 60 });
          scheduleOnRN(tick, 1);
        })
        .onUpdate((e) => {
          const next = snapEnd(startR.value, startC.value, e.x - inset, e.y - inset, cell, size);
          if (next.r !== endR.value || next.c !== endC.value) {
            endR.value = next.r;
            endC.value = next.c;
            const length = Math.max(Math.abs(next.r - startR.value), Math.abs(next.c - startC.value)) + 1;
            scheduleOnRN(tick, length);
          }
        })
        .onFinalize(() => {
          scheduleOnRN(finish, startR.value, startC.value, endR.value, endC.value);
          trailOpacity.value = reducedMotion ? 0 : withTiming(0, { duration: 180 });
        }),
    [cell, size, startR, startC, endR, endC, trailOpacity, tick, finish, reducedMotion],
  );
  /* eslint-enable react-hooks/immutability */

  const gridLines = useMemo(() => {
    const path = Skia.PathBuilder.Make();
    for (let index = 0; index <= size; index++) {
      const position = index * cell;
      path.moveTo(inset + position, inset);
      path.lineTo(inset + position, boardSize - inset);
      path.moveTo(inset, inset + position);
      path.lineTo(boardSize - inset, inset + position);
    }
    return path.detach();
  }, [boardSize, cell, size]);

  const foundCells = useMemo(() => {
    const cells = new Map<number, string>();
    found.forEach((word, index) => {
      lineCells(word.start, word.end)?.forEach(({ r, c }) => cells.set(r * size + c, FOUND_COLORS[index % FOUND_COLORS.length]));
    });
    return cells;
  }, [found, size]);

  const letters = useMemo(() => {
    if (!font) return null;
    const fontSize = cell * 0.5;
    const out: React.ReactElement[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const letter = grid[r][c];
        const width = font.measureText(letter).width;
        const cellIndex = r * size + c;
        out.push(
          <SkiaText
            key={`${r}-${c}`}
            x={inset + (c + 0.5) * cell - width / 2}
            y={inset + (r + 0.5) * cell + fontSize * 0.35}
            text={letter}
            font={font}
            color={foundCells.has(cellIndex) ? '#FFFFFF' : palette.text}
          />,
        );
      }
    }
    return out;
  }, [font, grid, cell, size, foundCells, palette.text]);

  const selections = useMemo(() => {
    if (!font) return null;
    return Array.from({ length: size * size }, (_, index) => {
      const row = Math.floor(index / size);
      const column = index % size;
      return (
        <SelectionCell
          key={`${row}-${column}`}
          row={row}
          column={column}
          letter={grid[row][column]}
          cell={cell}
          inset={inset}
          font={font}
          startR={startR}
          startC={startC}
          endR={endR}
          endC={endC}
          opacity={trailOpacity}
        />
      );
    });
  }, [font, size, grid, cell, startR, startC, endR, endC, trailOpacity]);

  const foundHighlights = useMemo(() => {
    const highlights: React.ReactElement[] = [];
    found.forEach((word, wordIndex) => {
      lineCells(word.start, word.end)?.forEach(({ r, c }) => {
        highlights.push(
          <Rect
            key={`${word.word}-${r}-${c}`}
            x={inset + c * cell + 1}
            y={inset + r * cell + 1}
            width={cell - 2}
            height={cell - 2}
            color={FOUND_COLORS[wordIndex % FOUND_COLORS.length]}
          />,
        );
      });
    });
    return highlights;
  }, [found, cell]);

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: boardSize, height: boardSize }} collapsable={false} accessible accessibilityLabel={`${size} by ${size} letter grid`}>
        <Canvas style={{ width: boardSize, height: boardSize }}>
          <Rect x={0} y={0} width={boardSize} height={boardSize} color={palette.dark} />
          <Rect x={2} y={2} width={boardSize - 4} height={boardSize - 4} color={palette.line} />
          <Rect x={inset} y={inset} width={boardSize - inset * 2} height={boardSize - inset * 2} color={palette.board} />
          {foundHighlights}
          <Path path={gridLines} style="stroke" strokeWidth={1} color={palette.boardLine} />
          {letters}
          {selections}
          <Rect x={1} y={1} width={boardSize - 2} height={boardSize - 2} color={palette.dark} style="stroke" strokeWidth={2} />
        </Canvas>
      </View>
    </GestureDetector>
  );
}
