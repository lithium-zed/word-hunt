import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BarChart3, LockKeyhole } from 'lucide-react-native';
import Header from '../components/Header';
import { PanelTexture } from '../components/SurfaceTextures';
import { useProgress } from '../state/ProgressContext';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';

const COLS = 5;
const GAP = 8;

export default function LevelsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { highestLevel, palette } = useProgress();

  const area = Math.min(width, 480) - 32;
  const itemSize = (area - GAP * (COLS - 1)) / COLS;
  const total = Math.max(30, highestLevel + 10);
  const data = useMemo(() => Array.from({ length: total }, (_, index) => index + 1), [total]);

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Levels" />
      <View style={[styles.progressPanel, { backgroundColor: palette.panel, borderColor: palette.dark }]}>
        <PanelTexture isDark={palette.isDark} />
        <View style={styles.progressCopy}>
          <View style={styles.world}>
            <BarChart3 size={17} color={palette.accentDark} />
            <Text style={[styles.worldText, { color: palette.text }]}>WORLD 1</Text>
          </View>
          <Text style={[styles.progressCount, { color: palette.text }]}>{Math.min(highestLevel - 1, 30)} / 30</Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: palette.panelLight, borderColor: palette.dark }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(((highestLevel - 1) / 30) * 100, 100)}%`, backgroundColor: palette.accent },
            ]}
          />
        </View>
      </View>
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
              accessibilityRole="button"
              accessibilityLabel={locked ? `Level ${item}, locked` : `Play level ${item}, ${size} by ${size}`}
              onPress={() => {
                if (locked) {
                  playSfx('locked');
                  return;
                }
                playSfx('tap');
                router.push({ pathname: '/game', params: { mode: 'campaign', level: String(item) } });
              }}
              style={({ pressed }) => [
                styles.cell,
                { backgroundColor: locked ? palette.panelLight : done ? palette.goodDark : palette.panel, borderColor: palette.dark },
                { width: itemSize, height: itemSize },
                current && { backgroundColor: palette.accent, borderWidth: 3 },
                pressed && !locked && styles.pressed,
              ]}
            >
              <PanelTexture isDark={palette.isDark} opacity={locked ? 0.16 : 0.12} />
              {locked ? <LockKeyhole size={17} color={palette.muted} /> : null}
              {!locked && <Text style={[styles.num, { color: current ? palette.dark : palette.text }]}>{item}</Text>}
              {!locked && (
                <Text style={[styles.sub, { color: current ? palette.dark : palette.muted }]}>{done ? '✓' : `${size}×${size}`}</Text>
              )}
              {locked && <Text style={[styles.lockedNum, { color: palette.muted }]}>{item}</Text>}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  progressPanel: { width: '92%', maxWidth: 448, marginTop: 12, padding: 12, borderWidth: 2, borderBottomWidth: 4, gap: 9, overflow: 'hidden' },
  progressCopy: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  world: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  worldText: { fontFamily: 'NDS12', fontSize: 12, letterSpacing: 0.5 },
  progressCount: { fontFamily: 'NDS12', fontSize: 11 },
  progressTrack: { height: 11, borderWidth: 1, padding: 2 },
  progressFill: { height: '100%' },
  cell: { borderWidth: 1, borderBottomWidth: 3, borderRadius: 2, alignItems: 'center', justifyContent: 'center', gap: 1, overflow: 'hidden' },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 1 },
  num: { fontFamily: 'NDS12', fontSize: 18 },
  sub: { fontFamily: 'NDS12', fontSize: 8 },
  lockedNum: { fontFamily: 'NDS12', fontSize: 8 },
});
