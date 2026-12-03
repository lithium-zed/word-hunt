import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { BarChart3, Check, LockKeyhole, Star } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import Header from '../components/Header';
import { LoopingBackground } from '../components/DesignTextures';
import NdsText from '../components/NdsText';
import { useProgress } from '../state/ProgressContext';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { colors } from '../theme';

const COLS = 5;
const GAP = 8;

export default function LevelsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { highestLevel, campaignBests } = useProgress();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const area = Math.min(width, 430) - 32;
  const itemSize = Math.floor((area - GAP * (COLS - 1)) / COLS);
  const total = Math.max(30, highestLevel + 10);
  const world = Math.floor((highestLevel - 1) / 30) + 1;
  const worldLevel = ((highestLevel - 1) % 30) + 1;
  const data = useMemo(() => Array.from({ length: total }, (_, index) => index + 1), [total]);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <LoopingBackground opacity={isDark ? 0.06 : 0.18} />
      <Header title="LEVEL SELECT" subtitle="CAMPAIGN MAP" />
      <View style={[styles.progressPanel, isDark && styles.progressPanelDark]}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center" style={styles.worldLabel}>
            <BarChart3 size={16} color={isDark ? '#6dd4ff' : '#006699'} />
            <NdsText className="text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text">
              WORLD {world}
            </NdsText>
          </View>
          <NdsText className="text-nds-9 font-nds-black text-nds-text dark:text-nds-dark-text">
            {worldLevel} / 30
          </NdsText>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(worldLevel / 30) * 100}%` }]} />
        </View>
      </View>
      <View style={styles.intro}>
        <NdsText className="text-center text-nds-10 text-nds-muted dark:text-nds-dark-muted">
          Select an unlocked stage to continue.
        </NdsText>
      </View>
      <FlatList
        data={data}
        keyExtractor={(number) => String(number)}
        numColumns={COLS}
        style={{ width: area, flex: 1 }}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const locked = item > highestLevel;
          const done = item < highestLevel;
          const current = item === highestLevel;
          const size = sizeForLevel(item);
          const stars = campaignBests[item]?.bestStars ?? 0;
          const tileStyle = current
            ? styles.current
            : done
              ? styles.done
              : isDark
                ? styles.lockedDark
                : styles.locked;
          const numberColor = current ? '#171a1d' : done ? '#ffffff' : isDark ? '#d4d8db' : '#303336';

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
              style={({ pressed }) => [
                styles.cell,
                { width: itemSize, height: itemSize },
                tileStyle,
                pressed && !locked && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                locked
                  ? `Level ${item}, locked`
                  : `Level ${item}, ${size} by ${size}${done ? `, ${stars} stars` : ''}`
              }
              accessibilityState={{ disabled: locked }}
            >
              {locked ? (
                <LockKeyhole size={16} color={isDark ? '#8a9094' : '#818589'} />
              ) : done ? (
                <Check size={18} color="#ffffff" strokeWidth={3} />
              ) : null}
              <NdsText style={[styles.num, { color: numberColor }]}>{item}</NdsText>
              {!locked && (
                done ? (
                  <View className="flex-row items-center" style={styles.doneDetails}>
                    <NdsText style={[styles.sub, { color: '#effff7' }]}>DONE</NdsText>
                    <Star
                      size={8}
                      color={stars ? colors.markerGold : isDark ? colors.darkMuted : colors.muted}
                      fill={stars ? colors.markerGold : 'transparent'}
                    />
                    <NdsText style={[styles.sub, { color: '#effff7' }]}>{stars}/3</NdsText>
                  </View>
                ) : (
                  <NdsText style={[styles.sub, { color: current ? '#27343a' : '#effff7' }]}>
                    {`${size}×${size}`}
                  </NdsText>
                )
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: 'transparent' },
  progressPanel: {
    width: '92%',
    maxWidth: 398,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  progressPanelDark: { backgroundColor: '#24282c', borderColor: '#696e72', shadowColor: '#050505' },
  worldLabel: { gap: 6 },
  progressTrack: { height: 9, overflow: 'hidden', backgroundColor: '#d5d5d5', borderWidth: 1, borderColor: '#4a4a4a' },
  progressFill: { height: '100%', backgroundColor: '#31bdf2' },
  intro: { width: '100%', paddingHorizontal: 16, paddingBottom: 8 },
  grid: { gap: GAP, paddingTop: 6, paddingBottom: 20 },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderRadius: 2,
    borderColor: '#60666a',
    backgroundColor: '#ffffff',
    shadowColor: '#a1a1a1',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  locked: { backgroundColor: '#f1f1f1', borderColor: '#a9abad', opacity: 0.75 },
  lockedDark: { backgroundColor: '#202528', borderColor: '#596064', opacity: 0.82 },
  done: { backgroundColor: '#32b98a', borderColor: '#155a4a', shadowColor: '#155a4a' },
  current: { backgroundColor: '#31bdf2', borderColor: '#111111', shadowColor: '#087687' },
  pressed: { transform: [{ translateY: 2 }], shadowOffset: { width: 0, height: 1 } },
  num: { fontSize: 17, fontWeight: '900' },
  sub: { fontSize: 7, fontWeight: '900', letterSpacing: 0.3 },
  doneDetails: { gap: 2 },
});
