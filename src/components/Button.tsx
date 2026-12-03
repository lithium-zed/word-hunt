import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { playSfx, type SfxName } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  sfx?: SfxName | null;
};

export default function Button({ title, onPress, variant = 'primary', disabled, style, sfx }: Props) {
  const { palette } = useProgress();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={() => {
        if (sfx !== null) playSfx(sfx ?? (variant === 'primary' ? 'confirm' : 'tap'));
        onPress();
      }}
      disabled={disabled}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Press events update Reanimated shared values.
        scale.value = reducedMotion ? 1 : withSpring(0.94, { damping: 15, stiffness: 400 });
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Press events update Reanimated shared values.
        scale.value = reducedMotion ? 1 : withSpring(1, { damping: 9, stiffness: 300 });
      }}
    >
      <Animated.View
        style={[
          styles.base,
          {
            backgroundColor:
              variant === 'primary' ? palette.accent :
              variant === 'danger' ? palette.danger : palette.panelLight,
            borderColor: palette.dark,
          },
          disabled && { opacity: 0.4 },
          style,
          animatedStyle,
        ]}
      >
        <Text style={[styles.text, { color: variant === 'primary' ? palette.dark : palette.text }]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 2,
    alignItems: 'center',
    minWidth: 220,
  },
  text: { fontFamily: 'NDS12', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
});
