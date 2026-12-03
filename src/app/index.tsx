import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { useIsFocused, useRouter } from 'expo-router';
import {
  ChevronRight,
  Gamepad2,
  Infinity as InfinityIcon,
  Settings,
  Sparkles,
  Zap,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoopingBackground } from '../components/DesignTextures';
import NdsText from '../components/NdsText';
import WordHuntLogo from '../components/WordHuntLogo';
import { useProgress } from '../state/ProgressContext';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { useColorScheme } from 'nativewind';

export default function HomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { highestLevel } = useProgress();
  const { colorScheme } = useColorScheme();
  const reducedMotion = useReducedMotion();
  const isDark = colorScheme === 'dark';
  const enterCard = (delay: number) =>
    reducedMotion ? undefined : FadeInDown.delay(delay).springify().damping(14);

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      className="flex-1 bg-transparent"
      style={styles.safeArea}
    >
      <LoopingBackground active={isFocused} opacity={isDark ? 0.06 : 0.18} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={reducedMotion ? undefined : ZoomIn.springify().damping(12)}
          style={styles.hero}
        >
          <View style={styles.eyebrow}>
            <Sparkles size={14} color="#006699" />
            <NdsText className="text-nds-8 font-nds-black tracking-nds-caps text-[#006699]">
              DAILY BRAIN BREAK
            </NdsText>
          </View>
          <WordHuntLogo width="100%" height={128} />
          <NdsText className="text-center text-nds-12 text-nds-muted dark:text-nds-dark-muted">
            Trace the letters. Find every hidden word.
          </NdsText>
        </Animated.View>

        <View style={styles.actions}>
          <Animated.View entering={enterCard(150)}>
            <Pressable
              onPress={() => {
                playSfx('confirm');
                router.push('/levels');
              }}
              style={({ pressed }) => [
                styles.primaryCard,
                isDark && styles.darkCard,
                pressed && styles.pressedCard,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Play Level ${highestLevel}`}
            >
              <View className="flex-row items-center" style={styles.cardRow}>
                <View style={[styles.cardIcon, styles.blueIcon]}>
                  <Gamepad2 size={26} color="#168fde" strokeWidth={2.5} />
                </View>
                <View style={styles.cardCopy}>
                  <NdsText className="text-nds-8 font-nds-black tracking-nds-label text-nds-muted dark:text-nds-dark-muted">
                    CONTINUE
                  </NdsText>
                  <NdsText className="text-nds-17 font-nds-black text-nds-text dark:text-nds-dark-text">
                    Play Level {highestLevel}
                  </NdsText>
                  <NdsText className="text-nds-9 text-nds-muted dark:text-nds-dark-muted">
                    {sizeForLevel(highestLevel)} × {sizeForLevel(highestLevel)} · Beginner
                  </NdsText>
                </View>
                <ChevronRight size={24} color={isDark ? '#f5f7f8' : '#161616'} />
              </View>
            </Pressable>
          </Animated.View>

          <View className="flex-row" style={styles.secondaryRow}>
            <Animated.View entering={enterCard(270)} style={styles.flex}>
              <Pressable
                onPress={() => {
                  playSfx('tap');
                  router.push('/unlimited');
                }}
                style={({ pressed }) => [
                  styles.modeCard,
                  isDark && styles.darkCard,
                  pressed && styles.pressedCard,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Unlimited, choose your grid"
              >
                <View style={[styles.cardIcon, styles.coralIcon]}>
                  <InfinityIcon size={24} color="#e64c61" strokeWidth={2.7} />
                </View>
                <NdsText className="text-nds-13 font-nds-black text-nds-text dark:text-nds-dark-text">
                  Unlimited
                </NdsText>
                <NdsText className="text-nds-8 text-nds-muted dark:text-nds-dark-muted">
                  Choose your grid
                </NdsText>
              </Pressable>
            </Animated.View>
            <Animated.View entering={enterCard(390)} style={styles.flex}>
              <Pressable
                onPress={() => {
                  playSfx('tap');
                  router.push('/settings');
                }}
                style={({ pressed }) => [
                  styles.modeCard,
                  isDark && styles.darkCard,
                  pressed && styles.pressedCard,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Settings"
              >
                <View style={[styles.cardIcon, styles.goldIcon]}>
                  <Settings size={23} color="#b27602" strokeWidth={2.6} />
                </View>
                <NdsText className="text-nds-13 font-nds-black text-nds-text dark:text-nds-dark-text">
                  Settings
                </NdsText>
                <NdsText className="text-nds-8 text-nds-muted dark:text-nds-dark-muted">
                  Make it yours
                </NdsText>
              </Pressable>
            </Animated.View>
          </View>

          <View style={[styles.streakCard, isDark && styles.darkCard]}>
            <View className="flex-row items-center" style={styles.cardRow}>
              <View style={styles.streakIcon}>
                <Zap size={19} color="#b27602" fill="#f2b52c" />
              </View>
              <View style={styles.cardCopy}>
                <NdsText className="text-nds-11 font-nds-black text-nds-text dark:text-nds-dark-text">
                  Start your streak
                </NdsText>
                <NdsText className="text-nds-8 text-nds-muted dark:text-nds-dark-muted">
                  Complete a puzzle today
                </NdsText>
              </View>
              <View style={styles.dayPill}>
                <NdsText className="text-nds-8 font-nds-black tracking-nds-label text-[#006699]">
                  DAY 1
                </NdsText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 20,
    gap: 26,
  },
  hero: { width: '100%', alignItems: 'center', gap: 10 },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#8d8d8d',
    borderRadius: 2,
    shadowColor: '#e1e1e1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  actions: { width: '100%', maxWidth: 390, gap: 12 },
  primaryCard: {
    minHeight: 100,
    padding: 12,
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderWidth: 4,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  darkCard: {
    backgroundColor: '#24282c',
    borderColor: '#858585',
    shadowColor: '#050505',
  },
  cardRow: { gap: 12 },
  cardIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#252525',
    borderRadius: 2,
    backgroundColor: '#ffffff',
    shadowColor: '#bcbcbc',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  blueIcon: { backgroundColor: '#eaf4f3' },
  coralIcon: { backgroundColor: '#fbe9e8' },
  goldIcon: { backgroundColor: '#fbf2da' },
  cardCopy: { flex: 1, gap: 3 },
  secondaryRow: { gap: 10 },
  flex: { flex: 1 },
  modeCard: {
    minHeight: 126,
    padding: 12,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 5,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderWidth: 4,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  pressedCard: { transform: [{ translateY: 3 }], shadowOffset: { width: 0, height: 1 } },
  streakCard: {
    minHeight: 72,
    paddingHorizontal: 10,
    paddingVertical: 9,
    justifyContent: 'center',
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
  streakIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#252525',
    borderRadius: 2,
    backgroundColor: '#f2b52c',
  },
  dayPill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: '#dffbfc',
    borderWidth: 1,
    borderColor: '#87cbd2',
    borderRadius: 2,
  },
});
