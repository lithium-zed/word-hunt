import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useColorScheme } from 'nativewind';
import { playSfx, type SfxName } from '../audio/sound';
import NdsText from './NdsText';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  onDisabledPress?: () => void;
  style?: StyleProp<ViewStyle>;
  sfx?: SfxName | null;
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  onDisabledPress,
  style,
  sfx,
}: Props) {
  const offset = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Pressable
      onPress={() => {
        if (disabled) {
          onDisabledPress?.();
          return;
        }
        if (sfx !== null) playSfx(sfx ?? (variant === 'primary' ? 'confirm' : 'tap'));
        onPress();
      }}
      disabled={disabled && !onDisabledPress}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability -- Press events update Reanimated shared values.
        offset.value = withSpring(3, { damping: 15, stiffness: 400 });
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability -- Press events update Reanimated shared values.
        offset.value = withSpring(0, { damping: 9, stiffness: 300 });
      }}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <Animated.View
        style={[
          styles.base,
          isDark ? styles.dark : styles.light,
          styles[variant],
          isDark && variant === 'secondary' && styles.darkSecondary,
          isDark && variant === 'danger' && styles.darkDanger,
          disabled && { opacity: 0.4 },
          style,
          animatedStyle,
        ]}
      >
        <NdsText
          className={
            variant === 'primary'
              ? 'text-hex-171a1d'
              : variant === 'danger'
                ? 'text-hex-171a1d dark:text-white'
                : 'text-nds-text dark:text-nds-dark-text'
          }
          style={[styles.text, styles.foreground]}
        >
          {title}
        </NdsText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: 220,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  light: { borderColor: '#4a4a4a', shadowColor: '#9c9c9c' },
  dark: { borderColor: '#858585', shadowColor: '#050505' },
  primary: { backgroundColor: '#31bdf2' },
  secondary: { backgroundColor: '#ffffff' },
  darkSecondary: { backgroundColor: '#2c3135' },
  danger: { backgroundColor: '#e64c61' },
  darkDanger: { backgroundColor: '#8f2433', borderColor: '#d9707e' },
  text: { fontSize: 17, fontWeight: '900', textAlign: 'center' },
  foreground: { zIndex: 1 },
});
