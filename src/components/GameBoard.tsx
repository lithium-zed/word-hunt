import React, { useCallback, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  Canvas,
  Circle,
  Path,
  RoundedRect,
  Skia,
  Text as SkiaText,
  useFont,
  type SkFont,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useColorScheme } from 'nativewind';
import { playFound, playSfx, playTick } from '../audio/sound';
import { matchSelection, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { cellSizeForBoard } from '../game/boardLayout';
import { colors } from '../theme';

interface Props {
  puzzle: Puzzle;
  boardSize: number; // width = height in px
  found: PlacedWord[]; // controlled by parent
  onWordFound: (word: PlacedWord) => void;
  onBoardTouch?: () => void;
  onSelectionRelease?: () => void;
  hintedWord?: PlacedWord | null;
  revealedWord?: PlacedWord | null;
  missShortSelections?: boolean;
  hapticsEnabled?: boolean;
}

const FOUND_COLORS = [
  colors.markerPink,
  colors.markerGold,
  colors.markerViolet,
  colors.markerGreen,
  colors.markerOrange,
  colors.markerBlue,
];

// Runs on the UI thread: snaps the finger position to the nearest of 8 directions.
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

function LetterCell({
  letter,
  row,
  column,
  cell,
  font,
  color,
  startR,
  startC,
  endR,
  endC,
  selectionOpacity,
}: {
  letter: string;
  row: number;
  column: number;
  cell: number;
  font: SkFont;
  color: string;
  startR: SharedValue<number>;
  startC: SharedValue<number>;
  endR: SharedValue<number>;
  endC: SharedValue<number>;
  selectionOpacity: SharedValue<number>;
}) {
  const bounds = font.measureText(letter);
  const x = (column + 0.5) * cell - bounds.x - bounds.width / 2;
  const y = (row + 0.5) * cell - bounds.y - bounds.height / 2;
  const selected = useDerivedValue(() => {
    if (selectionOpacity.value === 0) return 0;
    const rowDelta = endR.value - startR.value;
    const columnDelta = endC.value - startC.value;
    const steps = Math.max(Math.abs(rowDelta), Math.abs(columnDelta));
    const rowStep = Math.sign(rowDelta);
    const columnStep = Math.sign(columnDelta);
    const rowOffset = row - startR.value;
    const columnOffset = column - startC.value;
    const index = Math.max(Math.abs(rowOffset), Math.abs(columnOffset));
    return index <= steps &&
      startR.value + rowStep * index === row &&
      startC.value + columnStep * index === column
      ? selectionOpacity.value
      : 0;
  });
  const baseOpacity = useDerivedValue(() => 1 - selected.value);

  return (
    <>
      <SkiaText x={x} y={y} text={letter} font={font} color={color} opacity={baseOpacity} />
      <SkiaText x={x} y={y} text={letter} font={font} color="#ffffff" opacity={selected} />
    </>
  );
}

export default function GameBoard({
  puzzle,
  boardSize,
  found,
  onWordFound,
  onBoardTouch,
  onSelectionRelease,
  hintedWord,
  revealedWord,
  missShortSelections = false,
  hapticsEnabled = true,
}: Props) {
  const { size, grid } = puzzle;
  const cell = cellSizeForBoard(boardSize, size);
  const font = useFont(require('../../assets/fonts/NDS12.ttf'), cell * 0.58);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const reducedMotion = useReducedMotion();

  // Selection lives in shared values: dragging never re-renders React.
  const startR = useSharedValue(0);
  const startC = useSharedValue(0);
  const endR = useSharedValue(0);
  const endC = useSharedValue(0);
  const trailOpacity = useSharedValue(0);
  const hintPulse = useSharedValue(0);

  const tick = useCallback((length: number) => {
    playTick(length);
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);
  const notifyBoardTouch = useCallback(() => onBoardTouch?.(), [onBoardTouch]);
  const notifySelectionRelease = useCallback(() => onSelectionRelease?.(), [onSelectionRelease]);

  const markWordFound = useCallback((word: PlacedWord) => {
    if (found.some((item) => item.word === word.word)) return;
    playFound(found.length);
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onWordFound(word);
  }, [found, hapticsEnabled, onWordFound]);

  useEffect(() => {
    if (revealedWord && !found.some((item) => item.word === revealedWord.word)) {
      markWordFound(revealedWord);
    }
  }, [found, markWordFound, revealedWord]);

  useEffect(() => {
    cancelAnimation(hintPulse);
    if (!hintedWord) {
      hintPulse.value = 0;
      return;
    }
    if (reducedMotion) {
      hintPulse.value = 0.5;
      return;
    }
    hintPulse.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    return () => cancelAnimation(hintPulse);
  }, [hintedWord, hintPulse, reducedMotion]);

  const finish = useCallback((r0: number, c0: number, r1: number, c1: number) => {
    const match = matchSelection(puzzle, { r: r0, c: c0 }, { r: r1, c: c1 });
    const length = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
    if (match && !found.some((word) => word.word === match.word)) {
      markWordFound(match);
    } else if (!match && (length >= 3 || missShortSelections)) {
      playSfx('miss');
    }
  }, [found, missShortSelections, puzzle, markWordFound]);

  // Gesture callbacks update shared values after render on the UI thread.
  /* eslint-disable react-hooks/immutability */
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin((e) => {
          const r = Math.min(size - 1, Math.max(0, Math.floor(e.y / cell)));
          const c = Math.min(size - 1, Math.max(0, Math.floor(e.x / cell)));
          startR.value = r;
          startC.value = c;
          endR.value = r;
          endC.value = c;
          trailOpacity.value = withTiming(1, { duration: 60 });
          scheduleOnRN(notifyBoardTouch);
          scheduleOnRN(tick, 1);
        })
        .onUpdate((e) => {
          const next = snapEnd(startR.value, startC.value, e.x, e.y, cell, size);
          if (next.r !== endR.value || next.c !== endC.value) {
            endR.value = next.r;
            endC.value = next.c;
            const length = Math.max(Math.abs(next.r - startR.value), Math.abs(next.c - startC.value)) + 1;
            scheduleOnRN(tick, length);
          }
        })
        .onFinalize(() => {
          scheduleOnRN(finish, startR.value, startC.value, endR.value, endC.value);
          scheduleOnRN(notifySelectionRelease);
          trailOpacity.value = withTiming(0, { duration: 220 });
        }),
    [
      cell,
      size,
      startR,
      startC,
      endR,
      endC,
      trailOpacity,
      tick,
      finish,
      notifyBoardTouch,
      notifySelectionRelease,
    ]
  );
  /* eslint-enable react-hooks/immutability */

  const selectionPath = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    if (trailOpacity.value === 0) return p.detach();
    const rowDelta = endR.value - startR.value;
    const columnDelta = endC.value - startC.value;
    const steps = Math.max(Math.abs(rowDelta), Math.abs(columnDelta));
    const rowStep = Math.sign(rowDelta);
    const columnStep = Math.sign(columnDelta);
    for (let index = 0; index <= steps; index++) {
      const x = (startC.value + columnStep * index) * cell;
      const y = (startR.value + rowStep * index) * cell;
      const inset = 1.5;
      p.moveTo(x + inset, y + inset);
      p.lineTo(x + cell - inset, y + inset);
      p.lineTo(x + cell - inset, y + cell - inset);
      p.lineTo(x + inset, y + cell - inset);
      p.close();
    }
    return p.detach();
  });
  const hintRadius = useDerivedValue(() => cell * (0.3 + hintPulse.value * 0.1));
  const hintOpacity = useDerivedValue(() => 0.3 + (1 - hintPulse.value) * 0.7);
  const gridLines = useMemo(() => {
    const path = Skia.PathBuilder.Make();
    for (let index = 1; index < size; index++) {
      const position = index * cell;
      path.moveTo(position, 0);
      path.lineTo(position, boardSize);
      path.moveTo(0, position);
      path.lineTo(boardSize, position);
    }
    return path.detach();
  }, [size, cell, boardSize]);

  const foundCellColors = useMemo(() => {
    const cellColors = new Map<number, string>();
    found.forEach((word, wordIndex) => {
      const rowStep = Math.sign(word.end.r - word.start.r);
      const columnStep = Math.sign(word.end.c - word.start.c);
      const steps = Math.max(
        Math.abs(word.end.r - word.start.r),
        Math.abs(word.end.c - word.start.c)
      );
      for (let step = 0; step <= steps; step++) {
        const row = word.start.r + rowStep * step;
        const column = word.start.c + columnStep * step;
        cellColors.set(row * size + column, FOUND_COLORS[wordIndex % FOUND_COLORS.length]);
      }
    });
    return cellColors;
  }, [found, size]);

  const letters = useMemo(() => {
    if (!font) return null;
    const out: React.ReactElement[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const index = r * size + c;
        out.push(
          <LetterCell
            key={`${r}-${c}`}
            letter={grid[r][c]}
            row={r}
            column={c}
            cell={cell}
            font={font}
            color={foundCellColors.has(index) ? '#ffffff' : isDark ? colors.boardTextDark : colors.boardText}
            startR={startR}
            startC={startC}
            endR={endR}
            endC={endC}
            selectionOpacity={trailOpacity}
          />
        );
      }
    }
    return out;
  }, [font, grid, cell, size, foundCellColors, isDark, startR, startC, endR, endC, trailOpacity]);

  return (
    <GestureDetector gesture={pan}>
      <View
        style={{ width: boardSize, height: boardSize }}
        collapsable={false}
        accessibilityLabel={`${size} by ${size} letter grid`}
      >
        <Canvas style={{ width: boardSize, height: boardSize }}>
          <RoundedRect
            x={0}
            y={0}
            width={boardSize}
            height={boardSize}
            r={2}
            color={isDark ? colors.boardDark : colors.board}
          />
          <Path
            path={gridLines}
            style="stroke"
            strokeWidth={Math.max(1, boardSize / 340)}
            color={isDark ? colors.boardGridDark : colors.boardGrid}
          />

          {[...foundCellColors].map(([index, color]) => {
            const row = Math.floor(index / size);
            const column = index % size;
            return (
              <RoundedRect
                key={index}
                x={column * cell + 1.5}
                y={row * cell + 1.5}
                width={cell - 3}
                height={cell - 3}
                r={1}
                color={color}
              />
            );
          })}

          {hintedWord ? (
            <Circle
              cx={(hintedWord.start.c + 0.5) * cell}
              cy={(hintedWord.start.r + 0.5) * cell}
              r={hintRadius}
              color={colors.accent}
              style="stroke"
              strokeWidth={Math.max(2, cell * 0.05)}
              opacity={hintOpacity}
            />
          ) : null}

          <Path path={selectionPath} color="#31bdf2" opacity={trailOpacity} />

          {letters}
          <RoundedRect
            x={1.5}
            y={1.5}
            width={boardSize - 3}
            height={boardSize - 3}
            r={2}
            style="stroke"
            strokeWidth={3}
            color={isDark ? '#858585' : '#4a4a4a'}
          />
        </Canvas>
      </View>
    </GestureDetector>
  );
}
