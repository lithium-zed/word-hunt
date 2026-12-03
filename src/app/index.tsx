import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronRight, Gamepad2, Infinity as InfinityIcon, Settings } from 'lucide-react-native';
import { useProgress } from '../state/ProgressContext';
import { APP_NAME } from '../theme';
import { sizeForLevel } from '../game/tiers';
import { playSfx } from '../audio/sound';

const LOGO_COLORS = ['#30BAF3', '#F2BD42', '#32B98A', '#E9537F'];

export default function HomeScreen() {
  const router = useRouter();
  const { highestLevel, palette, booted } = useProgress();
  const reducedMotion = useReducedMotion();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.screen }]}>
      <View style={styles.content}>
        <Animated.View entering={reducedMotion ? undefined : ZoomIn.springify().damping(12)} style={styles.hero}>
          <View style={styles.wordRow} accessibilityLabel={APP_NAME}>
            {'WORD'.split('').map((letter, index) => (
              <Text
                key={`${letter}-${index}`}
                style={[
                  styles.logoLetter,
                  { backgroundColor: LOGO_COLORS[index], color: palette.dark, borderColor: palette.dark },
                ]}
              >
                {letter}
              </Text>
            ))}
          </View>
          <Text style={[styles.logoHunt, { color: palette.text }]}>HUNT</Text>
          <Text style={[styles.tag, { color: palette.muted }]}>TRACE THE LETTERS. FIND EVERY WORD.</Text>
        </Animated.View>

        {booted && (
          <View style={styles.actions} accessibilityLabel="Game modes">
            <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(0).springify().damping(14)}>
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
            </Animated.View>
            <View style={styles.secondaryRow}>
              <Animated.View style={styles.secondaryItem} entering={reducedMotion ? undefined : FadeInDown.delay(120).springify().damping(14)}>
                <MenuCard
                  label="UNLIMITED"
                  title="Free play"
                  detail="CHOOSE A GRID"
                  icon={<InfinityIcon size={24} color="#E9537F" strokeWidth={2.7} />}
                  color={palette.panel}
                  palette={palette}
                  onPress={() => router.push('/unlimited')}
                />
              </Animated.View>
              <Animated.View style={styles.secondaryItem} entering={reducedMotion ? undefined : FadeInDown.delay(240).springify().damping(14)}>
                <MenuCard
                  label="SETTINGS"
                  title="Options"
                  detail="MAKE IT YOURS"
                  icon={<Settings size={23} color="#C28713" strokeWidth={2.6} />}
                  color={palette.panel}
                  palette={palette}
                  onPress={() => router.push('/settings')}
                />
              </Animated.View>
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
        { backgroundColor: color, borderColor: palette.dark, borderBottomColor: palette.dark },
        primary && styles.primaryCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: primary ? 'rgba(255,255,255,0.55)' : palette.panelLight }]}>
        {icon}
      </View>
      <View style={styles.cardCopy}>
        <Text style={[styles.cardLabel, { color: primary ? palette.dark : palette.muted }]}>{label}</Text>
        <Text style={[styles.cardTitle, { color: primary ? palette.dark : palette.text }]}>{title}</Text>
        <Text style={[styles.cardDetail, { color: primary ? palette.dark : palette.muted }]}>{detail}</Text>
      </View>
      <ChevronRight size={20} color={primary ? palette.dark : palette.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 430, flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 18, gap: 24 },
  hero: { alignItems: 'center' },
  wordRow: { flexDirection: 'row', gap: 4 },
  logoLetter: {
    width: 52,
    height: 58,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontFamily: 'NDS12',
    fontSize: 28,
    borderWidth: 2,
    borderBottomWidth: 5,
  },
  logoHunt: { fontFamily: 'NDS12', fontSize: 40, letterSpacing: 10, marginTop: 1 },
  tag: { fontFamily: 'NDS12', fontSize: 9, letterSpacing: 0.7, marginTop: 12, textAlign: 'center' },
  actions: { gap: 12 },
  secondaryRow: { flexDirection: 'row', gap: 12 },
  secondaryItem: { flex: 1 },
  card: {
    minHeight: 104,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 2,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  primaryCard: { minHeight: 116 },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  iconBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(16,32,44,0.18)' },
  cardCopy: { flex: 1, gap: 2 },
  cardLabel: { fontFamily: 'NDS12', fontSize: 9, letterSpacing: 0.8 },
  cardTitle: { fontFamily: 'NDS12', fontSize: 16 },
  cardDetail: { fontFamily: 'NDS12', fontSize: 9 },
  footer: { width: '100%', borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerCopy: { fontFamily: 'NDS12', fontSize: 9 },
  footerVersion: { fontFamily: 'NDS12', fontSize: 8 },
});
