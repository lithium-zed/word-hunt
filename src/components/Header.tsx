import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { playSfx } from '../audio/sound';
import { useProgress } from '../state/ProgressContext';

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export default function Header({ title }: { title: string }) {
  const goBack = useGoBack();
  const { palette } = useProgress();
  return (
    <View style={[styles.row, { backgroundColor: palette.accent, borderBottomColor: palette.dark }]}>
      <Pressable
        onPress={() => {
          playSfx('back');
          goBack();
        }}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={({ pressed }) => [
          styles.side,
          styles.hardwareButton,
          { backgroundColor: palette.panel, borderColor: palette.dark },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.back, { color: palette.dark }]}>‹</Text>
      </Pressable>
      <Text style={[styles.title, { color: palette.dark }]}>{title.toUpperCase()}</Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 3,
    gap: 8,
  },
  side: { width: 42, height: 38 },
  hardwareButton: { borderWidth: 2, borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  back: { fontFamily: 'NDS12', fontSize: 31, lineHeight: 34, fontWeight: '900' },
  title: { flex: 1, textAlign: 'center', fontFamily: 'NDS12', fontSize: 16, fontWeight: '900', letterSpacing: 0.6 },
});
