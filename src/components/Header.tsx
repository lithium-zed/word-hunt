import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { playSfx } from '../audio/sound';
import { colors } from '../theme';

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export default function Header({ title }: { title: string }) {
  const goBack = useGoBack();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => {
          playSfx('back');
          goBack();
        }}
        hitSlop={12}
        style={styles.side}
      >
        <Text style={styles.back}>←</Text>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', width: '100%', paddingHorizontal: 16, paddingVertical: 8 },
  side: { width: 44 },
  back: { color: colors.text, fontSize: 28, fontWeight: '700' },
  title: { flex: 1, textAlign: 'center', color: colors.text, fontSize: 22, fontWeight: '900' },
});
