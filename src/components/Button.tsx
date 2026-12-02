import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { playSfx, type SfxName } from '../audio/sound';
import { colors } from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  sfx?: SfxName | null;
};

export default function Button({ title, onPress, variant = 'primary', disabled, style, sfx }: Props) {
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
        scale.value = withSpring(0.94, { damping: 15, stiffness: 400 });
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Press events update Reanimated shared values.
        scale.value = withSpring(1, { damping: 9, stiffness: 300 });
      }}
    >
      <Animated.View style={[styles.base, styles[variant], disabled && { opacity: 0.4 }, style, animatedStyle]}>
        <Text style={[styles.text, variant === 'primary' && { color: colors.dark }]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 999, alignItems: 'center', minWidth: 220 },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.panelLight },
  danger: { backgroundColor: colors.danger },
  text: { color: colors.text, fontSize: 17, fontWeight: '800' },
});
