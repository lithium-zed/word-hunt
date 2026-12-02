import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import Button from './Button';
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
  actions: ModalAction[];
}

// Rendered as an overlay (not a native Modal) so it can animate both in and out.
// Place it as the last child of the screen.
export default function LevelCompleteModal({ visible, title, subtitle, actions }: Props) {
  if (!visible) return null;
  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={styles.backdrop}
    >
      <Animated.View
        entering={ZoomIn.springify().damping(13).stiffness(170)}
        exiting={ZoomOut.duration(120)}
        style={styles.card}
      >
        <Animated.Text entering={ZoomIn.delay(150).springify().damping(7)} style={styles.emoji}>
          🎉
        </Animated.Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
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
  card: { width: '100%', maxWidth: 360, backgroundColor: colors.panel, borderRadius: 24, padding: 24, alignItems: 'center', gap: 8 },
  emoji: { fontSize: 44 },
  title: { color: colors.text, fontSize: 26, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 15, marginBottom: 8 },
  actions: { gap: 10, marginTop: 8, alignSelf: 'stretch', alignItems: 'center' },
});
