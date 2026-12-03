import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useReducedMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import Button from './Button';
import { useProgress } from '../state/ProgressContext';

export interface ModalAction {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface Props {
  visible: boolean;
  title: string;
  subtitle?: string;
  actions: ModalAction[];
}

// Rendered as an overlay (not a native Modal) so it can animate both in and out.
// Place it as the last child of the screen.
export default function LevelCompleteModal({ visible, title, subtitle, actions }: Props) {
  const { palette } = useProgress();
  const reducedMotion = useReducedMotion();
  if (!visible) return null;
  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeIn.duration(180)}
      exiting={reducedMotion ? undefined : FadeOut.duration(150)}
      style={[styles.backdrop, { backgroundColor: 'rgba(5,7,20,0.75)' }]}
    >
      <Animated.View
        entering={reducedMotion ? undefined : ZoomIn.springify().damping(13).stiffness(170)}
        exiting={reducedMotion ? undefined : ZoomOut.duration(120)}
        style={[styles.card, { backgroundColor: palette.panel, borderColor: palette.dark }]}
      >
        <Animated.View
          entering={reducedMotion ? undefined : ZoomIn.delay(150).springify().damping(7)}
          style={[styles.icon, { backgroundColor: palette.accent }]}
        >
          <Check size={30} color={palette.dark} strokeWidth={3} />
        </Animated.View>
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: palette.muted }]}>{subtitle}</Text> : null}
        <View style={styles.actions}>
          {actions.map((a, i) => (
            <Animated.View
              key={a.title}
              entering={reducedMotion ? undefined : FadeInDown.delay(250 + i * 80).springify().damping(14)}
            >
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: { width: '100%', maxWidth: 360, borderWidth: 3, borderBottomWidth: 6, borderRadius: 2, padding: 24, alignItems: 'center', gap: 8 },
  icon: { width: 52, height: 52, borderWidth: 2, borderColor: '#10202C', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontFamily: 'NDS12', fontSize: 18, textAlign: 'center' },
  subtitle: { fontFamily: 'NDS12', fontSize: 11, marginBottom: 8 },
  actions: { gap: 10, marginTop: 8, alignSelf: 'stretch', alignItems: 'center' },
});
