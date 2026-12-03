import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useRouter } from 'expo-router';
import { ChevronRight, Gamepad2, Infinity as InfinityIcon, Settings } from 'lucide-react-native';
import WordHuntLogo from '../components/WordHuntLogo';
import { PanelTexture } from '../components/SurfaceTextures';
import { useProgress } from '../state/ProgressContext';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';

export default function HomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { highestLevel, palette, booted } = useProgress();
  const reducedMotion = useReducedMotion();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Animated.View entering={reducedMotion ? undefined : ZoomIn.springify().damping(12)} style={styles.hero}>
          <WordHuntLogo width={250} />
          <Text style={[styles.tag, { color: palette.muted }]}>TRACE THE LETTERS. FIND EVERY WORD.</Text>
        </Animated.View>

        {booted && (
          <View style={styles.actions} accessibilityLabel="Game modes">
            <MenuReveal delay={0} isFocused={isFocused} reducedMotion={reducedMotion}>
              <MenuCard
                label="CONTINUE"
                title={`Play Level ${highestLevel}`}
                detail={`${sizeForLevel(highestLevel)} × ${sizeForLevel(highestLevel)}  ·  CAMPAIGN`}
                icon={<Gamepad2 size={26} color={palette.dark} strokeWidth={2.5} />}
                color={palette.accent}
                palette={palette}
                onPress={() => router.push('/levels')}
                primary
              />
            </MenuReveal>
            <View style={styles.secondaryRow}>
              <MenuReveal style={styles.secondaryItem} delay={120} isFocused={isFocused} reducedMotion={reducedMotion}>
                <MenuCard
                  label="UNLIMITED"
                  title="Free play"
                  detail="CHOOSE A GRID"
                  icon={<InfinityIcon size={24} color="#E9537F" strokeWidth={2.7} />}
                  color={palette.panel}
                  palette={palette}
                  onPress={() => router.push('/unlimited')}
                />
              </MenuReveal>
              <MenuReveal style={styles.secondaryItem} delay={240} isFocused={isFocused} reducedMotion={reducedMotion}>
                <MenuCard
                  label="SETTINGS"
                  title="Options"
                  detail="MAKE IT YOURS"
                  icon={<Settings size={23} color="#C28713" strokeWidth={2.6} />}
                  color={palette.panel}
                  palette={palette}
                  onPress={() => router.push('/settings')}
                />
              </MenuReveal>
            </View>
          </View>
        )}
        <View style={[styles.footer, { borderColor: palette.line, backgroundColor: palette.panel }]}>
          <Text style={[styles.footerCopy, { color: palette.text }]}>READY FOR A BRAIN BREAK?</Text>
          <Text style={[styles.footerVersion, { color: palette.muted }]}>WORD HUNT OS · V1.0</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

function MenuReveal({
  delay,
  isFocused,
  reducedMotion,
  style,
  children,
}: {
  delay: number;
  isFocused: boolean;
  reducedMotion: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const progress = useSharedValue(reducedMotion ? 1 : 0);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, progress.value)),
    transform: [{ translateY: (1 - progress.value) * 14 }, { scale: 0.92 + progress.value * 0.08 }],
  }));

  useEffect(() => {
    if (reducedMotion) {
      progress.value = 1;
      return;
    }
    if (!isFocused) {
      progress.value = 0;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(
      delay,
      withSequence(
        withTiming(1.4, { duration: 180, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 80, easing: Easing.out(Easing.quad) }),
      ),
    );
  }, [delay, isFocused, progress, reducedMotion]);

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

function MenuCard({
  label,
  title,
  detail,
  icon,
  color,
  palette,
  onPress,
  primary = false,
}: {
  label: string;
  title: string;
  detail: string;
  icon: React.ReactNode;
  color: string;
  palette: ReturnType<typeof useProgress>['palette'];
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        playSfx(primary ? 'confirm' : 'tap');
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        primary ? styles.primaryCard : styles.secondaryCard,
        { backgroundColor: color, borderColor: palette.dark, borderBottomColor: palette.dark },
        pressed && styles.pressed,
      ]}
    >
      <PanelTexture isDark={palette.isDark} opacity={primary ? 0.14 : 0.32} />
      {primary ? (
        <>
          <View style={[styles.iconBox, { backgroundColor: 'rgba(255,255,255,0.55)' }]}>{icon}</View>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardLabel, { color: palette.dark }]}>{label}</Text>
            <Text style={[styles.cardTitle, { color: palette.dark }]}>{title}</Text>
            <Text style={[styles.cardDetail, { color: palette.dark }]}>{detail}</Text>
          </View>
          <ChevronRight size={20} color={palette.dark} />
        </>
      ) : (
        <>
          <View style={styles.secondaryTop}>
            <View style={[styles.iconBox, { backgroundColor: palette.panelLight }]}>{icon}</View>
            <ChevronRight size={18} color={palette.muted} />
          </View>
          <Text style={[styles.cardLabel, { color: palette.muted }]}>{label}</Text>
          <Text style={[styles.cardTitle, { color: palette.text }]}>{title}</Text>
          <Text style={[styles.cardDetail, { color: palette.muted }]}>{detail}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 430, flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 18, gap: 20 },
  hero: { alignItems: 'center' },
  tag: { fontFamily: 'NDS12', fontSize: 9, letterSpacing: 0.7, marginTop: 12, textAlign: 'center' },
  actions: { gap: 12 },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  secondaryItem: { flex: 1 },
  card: {
    minHeight: 104,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 2,
    padding: 10,
    gap: 7,
    overflow: 'hidden',
  },
  primaryCard: { minHeight: 116, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11 },
  secondaryCard: { width: '100%', minHeight: 142, flexDirection: 'column', alignItems: 'stretch' },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  secondaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  iconBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(16,32,44,0.18)' },
  cardCopy: { flex: 1, minWidth: 0, gap: 2 },
  cardLabel: { fontFamily: 'NDS12', fontSize: 9, letterSpacing: 0.8 },
  cardTitle: { fontFamily: 'NDS12', fontSize: 16, flexShrink: 1 },
  cardDetail: { fontFamily: 'NDS12', fontSize: 9, flexShrink: 1 },
  footer: { width: '100%', borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  footerCopy: { fontFamily: 'NDS12', fontSize: 9, flexShrink: 1 },
  footerVersion: { fontFamily: 'NDS12', fontSize: 8, flexShrink: 1, textAlign: 'right' },
});
