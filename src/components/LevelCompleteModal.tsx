import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Sparkles, Star } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import Button from './Button';
import NdsText from './NdsText';
import { colors } from '../theme';

export interface ModalAction {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface Props {
  visible: boolean;
  title: string;
  subtitle?: string;
  stars?: number;
  time?: string;
  score?: number;
  isNewBest?: boolean;
  actions: ModalAction[];
}

// Rendered as an overlay (not a native Modal) so it can animate both in and out.
// Place it as the last child of the screen.
export default function LevelCompleteModal({
  visible,
  title,
  subtitle,
  stars,
  time,
  score,
  isNewBest,
  actions,
}: Props) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  if (!visible) return null;
  // Avoid Reanimated's web exit cleanup racing React's removal of this nested overlay.
  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={Platform.OS === 'web' ? undefined : FadeOut.duration(150)}
      style={styles.backdrop}
    >
      <Animated.View
        entering={ZoomIn.springify().damping(13).stiffness(170)}
        exiting={Platform.OS === 'web' ? undefined : ZoomOut.duration(120)}
        style={[styles.card, isDark && styles.darkCard]}
        accessibilityViewIsModal
      >
        <Animated.View entering={ZoomIn.delay(150).springify().damping(7)} style={styles.icon}>
          <Sparkles size={32} color="#087485" strokeWidth={2.6} />
        </Animated.View>
        <NdsText className="text-center text-nds-20 font-nds-black text-nds-text dark:text-nds-dark-text">
          {title}
        </NdsText>
        {subtitle ? (
          <NdsText className="mb-2 text-center text-nds-11 text-nds-muted dark:text-nds-dark-muted">
            {subtitle}
          </NdsText>
        ) : null}
        {stars !== undefined && time !== undefined && score !== undefined ? (
          <View style={styles.results} accessibilityLabel={`${stars} stars, time ${time}, score ${score}`}>
            <View style={styles.stars}>
              {[0, 1, 2].map((index) => (
                <Star
                  key={index}
                  size={20}
                  color={index < stars ? colors.markerGold : isDark ? colors.darkMuted : colors.muted}
                  fill={index < stars ? colors.markerGold : 'transparent'}
                  strokeWidth={2.5}
                />
              ))}
              <NdsText className="text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text">
                {stars} STAR{stars === 1 ? '' : 'S'}
              </NdsText>
            </View>
            <NdsText className="text-center text-nds-9 font-nds-black tracking-nds-label text-nds-text dark:text-nds-dark-text">
              TIME {time} · SCORE {score.toLocaleString()}
            </NdsText>
            {isNewBest ? (
              <NdsText
                className="text-center text-nds-9 font-nds-black tracking-nds-label"
                style={{ color: colors.good }}
              >
                New best!
              </NdsText>
            ) : null}
          </View>
        ) : null}
        <View style={styles.actions}>
          {actions.map((a, i) => (
            <Animated.View key={a.title} entering={FadeInDown.delay(250 + i * 80).springify().damping(14)}>
              <Button title={a.title} onPress={a.onPress} variant={a.variant} />
            </Animated.View>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    elevation: 20,
    backgroundColor: 'rgba(5,7,20,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderWidth: 4,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  darkCard: { backgroundColor: '#24282c', borderColor: '#858585', shadowColor: '#050505' },
  icon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dffbfc',
    borderWidth: 3,
    borderColor: '#087485',
    borderRadius: 2,
  },
  results: { alignItems: 'center', gap: 5, marginBottom: 4 },
  stars: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actions: { gap: 10, marginTop: 8, alignSelf: 'stretch', alignItems: 'center' },
});
