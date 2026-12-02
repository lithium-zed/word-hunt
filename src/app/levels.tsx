import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Header from '../components/Header';
import { useProgress } from '../state/ProgressContext';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { colors } from '../theme';

const COLS = 5;
const GAP = 8;

export default function LevelsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { highestLevel } = useProgress();

  const area = Math.min(width, 480) - 32;
  const itemSize = (area - GAP * (COLS - 1)) / COLS;
  const total = Math.max(30, highestLevel + 10);
  const data = useMemo(() => Array.from({ length: total }, (_, index) => index + 1), [total]);

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Levels" />
      <FlatList
        data={data}
        keyExtractor={(number) => String(number)}
        numColumns={COLS}
        style={{ width: area, flex: 1 }}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{ gap: GAP, paddingVertical: 12 }}
        renderItem={({ item }) => {
          const locked = item > highestLevel;
          const done = item < highestLevel;
          const current = item === highestLevel;
          const size = sizeForLevel(item);
          return (
            <Pressable
              onPress={() => {
                if (locked) {
                  playSfx('locked');
                  return;
                }
                playSfx('tap');
                router.push({ pathname: '/game', params: { mode: 'campaign', level: String(item) } });
              }}
              style={[
                styles.cell,
                { width: itemSize, height: itemSize },
                locked && styles.locked,
                done && styles.done,
                current && styles.current,
              ]}
            >
              <Text style={[styles.num, current && styles.onAccent]}>{locked ? '🔒' : item}</Text>
              {!locked && (
                <Text style={[styles.sub, current && styles.onAccent]}>{done ? '✓' : `${size}×${size}`}</Text>
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  cell: { borderRadius: 14, backgroundColor: colors.panelLight, alignItems: 'center', justifyContent: 'center' },
  locked: { backgroundColor: colors.panel, opacity: 0.6 },
  done: { backgroundColor: colors.goodDark },
  current: { backgroundColor: colors.accent },
  num: { color: colors.text, fontSize: 20, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  onAccent: { color: colors.dark },
});
