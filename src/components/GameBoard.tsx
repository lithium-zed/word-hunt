import React, { useCallback, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { BlurMask, Canvas, Path, RoundedRect, Skia, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { playFound, playSfx, playTick } from '../audio/sound';
import { matchSelection, type PlacedWord, type Puzzle } from '../game/generatePuzzle';
import { colors } from '../theme';

interface Props {
  puzzle: Puzzle;
  boardSize: number; // width = height in px
  found: PlacedWord[]; // controlled by parent
  onWordFound: (word: PlacedWord) => void;
  hapticsEnabled?: boolean;
}

const FOUND_COLORS = ['#FF6B6B', '#4DABF7', '#51CF66', '#FFD43B', '#CC5DE8', '#FF922B', '#20C997', '#F06595'];
const TRAIL_COLOR = '#4DABF7';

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

// A found word's highlight: the bar sweeps in and pops with a spring.
function FoundHighlight({ word, color, cell }: { word: PlacedWord; color: string; cell: number }) {
  const pop = useSharedValue(0);
  const sweep = useSharedValue(0);

  useEffect(() => {
    sweep.value = withTiming(1, { duration: 180 });
    pop.value = withSpring(1, { damping: 9, stiffness: 220, mass: 0.7 });
  }, [pop, sweep]);

  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    p.moveTo((word.start.c + 0.5) * cell, (word.start.r + 0.5) * cell);
    p.lineTo((word.end.c + 0.5) * cell + 0.01, (word.end.r + 0.5) * cell);
    return p.detach();
  }, [word, cell]);

  const strokeWidth = useDerivedValue(() => cell * 0.78 * pop.value);
  const opacity = useDerivedValue(() => 0.6 * Math.min(1, pop.value * 1.6));

  return (
    <Path
      path={path}
      style="stroke"
      strokeWidth={strokeWidth}
      strokeCap="round"
      color={color}
      opacity={opacity}
      start={0}
      end={sweep}
    />
  );
}

export default function GameBoard({ puzzle, boardSize, found, onWordFound, hapticsEnabled = true }: Props) {
  const { size, grid } = puzzle;
  const cell = boardSize / size;
  const font = useFont(Nunito_800ExtraBold, cell * 0.5);

  // Selection lives in shared values: dragging never re-renders React.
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
          trailOpacity.value = withTiming(0, { duration: 220 });
        }),
    [cell, size, startR, startC, endR, endC, trailOpacity, tick, finish]
  );
  /* eslint-enable react-hooks/immutability */

  // The selection bar, rebuilt on the UI thread every frame.
  const trailPath = useDerivedValue(() => {
    const p = Skia.PathBuilder.Make();
    p.moveTo((startC.value + 0.5) * cell, (startR.value + 0.5) * cell);
    p.lineTo((endC.value + 0.5) * cell + 0.01, (endR.value + 0.5) * cell);
    return p.detach();
  });
  const glowOpacity = useDerivedValue(() => trailOpacity.value * 0.55);
  const coreOpacity = useDerivedValue(() => trailOpacity.value * 0.7);

  // Letters never change during a puzzle, so build them once.
  const letters = useMemo(() => {
    if (!font) return null;
    const fontSize = cell * 0.5;
    const out: React.ReactElement[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const ch = grid[r][c];
        const w = font.measureText(ch).width;
        out.push(
          <SkiaText
            key={`${r}-${c}`}
            x={(c + 0.5) * cell - w / 2}
            y={(r + 0.5) * cell + fontSize * 0.35}
            text={ch}
            font={font}
            color={colors.text}
          />
        );
      }
    }
    return out;
  }, [font, grid, cell, size]);

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: boardSize, height: boardSize }} collapsable={false}>
        <Canvas style={{ width: boardSize, height: boardSize }}>
          <RoundedRect x={0} y={0} width={boardSize} height={boardSize} r={16} color={colors.panel} />

          {found.map((f, i) => (
            <FoundHighlight key={f.word} word={f} cell={cell} color={FOUND_COLORS[i % FOUND_COLORS.length]} />
          ))}

          <Path path={trailPath} style="stroke" strokeWidth={cell * 0.9} strokeCap="round" color={TRAIL_COLOR} opacity={glowOpacity}>
            <BlurMask blur={8} style="normal" />
          </Path>
          <Path path={trailPath} style="stroke" strokeWidth={cell * 0.74} strokeCap="round" color={TRAIL_COLOR} opacity={coreOpacity} />

          {letters}
        </Canvas>
      </View>
    </GestureDetector>
  );
}
