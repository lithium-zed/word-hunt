import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Header from '../components/Header';
import { useProgress } from '../state/ProgressContext';
import { GRID_SIZES, TIERS } from '../game/tiers';
import { playSfx } from '../audio/sound';
import { colors } from '../theme';

export default function UnlimitedScreen() {
  const router = useRouter();
  const { unlimitedSolved } = useProgress();

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Unlimited" />
      <Text style={styles.hint}>Pick a grid size. Every puzzle uses a random theme.</Text>
      <ScrollView contentContainerStyle={styles.list}>
        {GRID_SIZES.map((size) => {
          const tier = TIERS[size];
          return (
            <Pressable
              key={size}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              onPress={() => {
                playSfx('tap');
                router.push({ pathname: '/game', params: { mode: 'unlimited', size: String(size) } });
              }}
            >
              <View>
                <Text style={styles.size}>{size} × {size}</Text>
                <Text style={styles.meta}>{tier.wordCount[0]}–{tier.wordCount[1]} words</Text>
              </View>
              <Text style={styles.solved}>Solved: {unlimitedSolved[size] ?? 0}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  hint: { color: colors.muted, fontSize: 14, marginBottom: 8, paddingHorizontal: 24, textAlign: 'center' },
  list: { gap: 12, padding: 16, width: '100%', maxWidth: 480 },
  card: {
    backgroundColor: colors.panel,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  size: { color: colors.text, fontSize: 22, fontWeight: '900' },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  solved: { color: colors.accent, fontSize: 15, fontWeight: '800' },
});
