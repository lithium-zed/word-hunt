import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ChevronRight, Grid3X3, Sparkles } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GRID_SIZES, TIERS } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { LoopingBackground } from '../components/DesignTextures';
import Header from '../components/Header';
import NdsText from '../components/NdsText';
import { useProgress } from '../state/ProgressContext';
import { formatElapsedTime } from '../game/scoring';

const ACCENTS = ['#e64c61', '#f2b52c', '#35bd79', '#31bdf2', '#7355c5', '#469bd8'];

export default function UnlimitedScreen() {
  const router = useRouter();
  const { unlimitedSolved, unlimitedBests } = useProgress();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <LoopingBackground opacity={isDark ? 0.06 : 0.18} />
      <Header title="UNLIMITED" subtitle="PICK A GRID AND PLAY YOUR WAY" />
      <View className="flex-row items-center" style={styles.note}>
        <Sparkles size={16} color={isDark ? '#6dd4ff' : '#006699'} />
        <NdsText className="text-nds-9 text-nds-text dark:text-nds-dark-text">
          Every puzzle uses a fresh random theme
        </NdsText>
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {GRID_SIZES.map((size, index) => {
          const tier = TIERS[size];
          const solved = unlimitedSolved[size] ?? 0;
          const bestTimeMs = unlimitedBests[size]?.bestTimeMs ?? 0;
          return (
            <Pressable
              key={size}
              style={({ pressed }) => [
                styles.card,
                isDark && styles.darkCard,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                playSfx('tap');
                router.push({ pathname: '/game', params: { mode: 'unlimited', size: String(size) } });
              }}
              accessibilityRole="button"
              accessibilityLabel={`${size} by ${size} grid, ${tier.wordCount[0]} to ${tier.wordCount[1]} words, solved ${solved}, best time ${bestTimeMs ? formatElapsedTime(bestTimeMs) : 'not set'}`}
            >
              <View style={[styles.gridBadge, { backgroundColor: ACCENTS[index % ACCENTS.length] }]}>
                <Grid3X3 size={22} color="#ffffff" strokeWidth={2.5} />
              </View>
              <View style={styles.copy}>
                <NdsText className="text-nds-17 font-nds-black text-nds-text dark:text-nds-dark-text">
                  {size} × {size}
                </NdsText>
                <NdsText className="text-nds-9 text-nds-muted dark:text-nds-dark-muted">
                  {tier.wordCount[0]}–{tier.wordCount[1]} words
                </NdsText>
              </View>
              <View style={styles.solved}>
                <NdsText className="text-nds-8 font-nds-black tracking-nds-label text-nds-muted dark:text-nds-dark-muted">
                  SOLVED
                </NdsText>
                <NdsText className="text-nds-12 font-nds-black text-nds-text dark:text-nds-dark-text">
                  {solved}
                </NdsText>
                <NdsText className="text-nds-7 font-nds-black tracking-nds-label text-nds-muted dark:text-nds-dark-muted">
                  BEST {bestTimeMs ? formatElapsedTime(bestTimeMs) : '--:--'}
                </NdsText>
              </View>
              <ChevronRight size={20} color={isDark ? '#d2d7da' : '#303336'} />
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: 'transparent' },
  note: { width: '100%', paddingHorizontal: 16, paddingBottom: 8, gap: 7 },
  scroll: { flex: 1, width: '100%' },
  list: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
  },
  card: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    overflow: 'hidden',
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
  darkCard: {
    backgroundColor: '#24282c',
    borderColor: '#696e72',
    shadowColor: '#050505',
  },
  pressed: { transform: [{ translateY: 2 }], shadowOffset: { width: 0, height: 1 } },
  gridBadge: {
    width: 43,
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#252525',
    borderRadius: 2,
  },
  copy: { flex: 1, minWidth: 0, gap: 2, justifyContent: 'center' },
  solved: { alignItems: 'center', justifyContent: 'center', minWidth: 48, gap: 2 },
});
