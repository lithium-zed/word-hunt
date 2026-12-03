import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { APP_NAME } from '../theme';
import { useProgress } from '../state/ProgressContext';

export default function BootSplash() {
  const { palette } = useProgress();
  const reducedMotion = useReducedMotion();
  const sweepProgress = useSharedValue(0);
  const scanlineOffset = useSharedValue(0);
  const sweepStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -220 + sweepProgress.value * 440 }] }));
  const scanlineStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scanlineOffset.value }] }));

  /* eslint-disable react-hooks/immutability */
  React.useEffect(() => {
    if (reducedMotion) return;
    sweepProgress.value = withRepeat(withTiming(1, { duration: 1800 }), -1, false);
    scanlineOffset.value = withRepeat(withTiming(8, { duration: 900 }), -1, false);
    return () => {
      cancelAnimation(sweepProgress);
      cancelAnimation(scanlineOffset);
    };
  }, [reducedMotion, scanlineOffset, sweepProgress]);
  /* eslint-enable react-hooks/immutability */

  return (
    <Animated.View
      exiting={reducedMotion ? undefined : FadeOut.duration(180)}
      style={[styles.root, { backgroundColor: palette.screen, borderColor: palette.dark }]}
      accessibilityRole="progressbar"
      accessibilityLabel={`${APP_NAME} is loading`}
    >
      <View style={[styles.screenEdge, { borderColor: palette.line }]}>
        {!reducedMotion && (
          <>
            <Animated.View
              style={[styles.sweep, { backgroundColor: palette.accent }, sweepStyle]}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <Animated.View
              style={[styles.scanlines, scanlineStyle]}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {Array.from({ length: 96 }, (_, index) => (
                <View key={index} style={[styles.scanline, { top: index * 8, backgroundColor: palette.dark }]} />
              ))}
            </Animated.View>
          </>
        )}
        <View style={styles.logo}>
          <View style={styles.wordRow}>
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
          <Text style={[styles.hunt, { color: palette.text }]}>HUNT</Text>
        </View>
        <Text style={[styles.initializing, { color: palette.muted }]}>INITIALIZING LETTER GRID</Text>
        <Text style={[styles.ready, { color: palette.accentDark }]}>READY TO SEARCH</Text>
        <View style={styles.loader} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: 8 }, (_, index) => (
            <View
              key={index}
              style={[styles.segment, { backgroundColor: palette.accent, opacity: index < 6 ? 1 : 0.3 }]}
            />
          ))}
        </View>
        <Text style={[styles.version, { color: palette.muted }]}>WORD HUNT OS · V1.0</Text>
      </View>
    </Animated.View>
  );
}

const LOGO_COLORS = ['#30BAF3', '#F2BD42', '#32B98A', '#E9537F'];

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    padding: 12,
    borderWidth: 3,
  },
  screenEdge: {
    flex: 1,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  sweep: { position: 'absolute', top: 0, bottom: 0, width: 90, opacity: 0.13, zIndex: 1 },
  scanlines: { ...StyleSheet.absoluteFill, zIndex: 1 },
  scanline: { position: 'absolute', left: 0, right: 0, height: 1, opacity: 0.07 },
  logo: { alignItems: 'center', marginBottom: 22 },
  wordRow: { flexDirection: 'row', gap: 3 },
  logoLetter: {
    width: 43,
    height: 48,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontFamily: 'NDS12',
    fontSize: 24,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  hunt: { marginTop: 6, fontFamily: 'NDS12', fontSize: 32, letterSpacing: 7 },
  initializing: { fontFamily: 'NDS12', fontSize: 11, letterSpacing: 1 },
  ready: { fontFamily: 'NDS12', fontSize: 14, letterSpacing: 1 },
  loader: { flexDirection: 'row', gap: 4, marginTop: 10 },
  segment: { width: 18, height: 8, borderWidth: 1, borderColor: '#10202C' },
  version: { marginTop: 10, fontFamily: 'NDS12', fontSize: 10, letterSpacing: 1 },
});
