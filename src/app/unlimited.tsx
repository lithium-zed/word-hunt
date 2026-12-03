import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronRight, Grid3X3 } from 'lucide-react-native';
import Header from '../components/Header';
import { PanelTexture } from '../components/SurfaceTextures';
import { useProgress } from '../state/ProgressContext';
import { GRID_SIZES, TIERS } from '../game/tiers';
import { playSfx } from '../audio/sound';

export default function UnlimitedScreen() {
  const router = useRouter();
  const { unlimitedSolved, palette } = useProgress();

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Unlimited" />
      <View style={[styles.note, { borderColor: palette.line, backgroundColor: palette.panel }]}>
        <Text style={[styles.hint, { color: palette.muted }]}>PICK A GRID AND PLAY YOUR WAY</Text>
        <Text style={[styles.noteDetail, { color: palette.text }]}>Every puzzle uses a fresh random theme</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {GRID_SIZES.map((size, index) => {
          const tier = TIERS[size];
          const accent = GRID_ACCENTS[index % GRID_ACCENTS.length];
          return (
            <Pressable
              key={size}
              accessibilityRole="button"
              accessibilityLabel={`Play ${size} by ${size} grid, ${tier.wordCount[0]} to ${tier.wordCount[1]} words`}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: palette.panel, borderColor: palette.dark },
                pressed && styles.pressed,
              ]}
              onPress={() => {
                playSfx('tap');
                router.push({ pathname: '/game', params: { mode: 'unlimited', size: String(size) } });
              }}
            >
              <PanelTexture isDark={palette.isDark} opacity={0.28} />
              <View style={[styles.gridIcon, { backgroundColor: accent, borderColor: palette.dark }]}>
                <Grid3X3 size={22} color={palette.dark} strokeWidth={2.5} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={[styles.size, { color: palette.text }]}>{size} × {size}</Text>
                <Text style={[styles.meta, { color: palette.muted }]}>{tier.wordCount[0]}–{tier.wordCount[1]} WORDS</Text>
              </View>
              <View style={styles.solvedCount}>
                <Text style={[styles.solvedLabel, { color: palette.muted }]}>SOLVED</Text>
                <Text style={[styles.solved, { color: palette.accentDark }]}>{unlimitedSolved[size] ?? 0}</Text>
              </View>
              <ChevronRight size={20} color={palette.muted} />
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const GRID_ACCENTS = ['#F17066', '#F2BD42', '#55C99A', '#30BAF3', '#A85CC7', '#469BD8'];

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  note: { width: '92%', maxWidth: 448, marginTop: 12, marginBottom: 4, padding: 10, borderWidth: 1, alignItems: 'center' },
  hint: { fontFamily: 'NDS12', fontSize: 9, letterSpacing: 0.7 },
  noteDetail: { fontFamily: 'NDS12', fontSize: 11, marginTop: 5, textAlign: 'center' },
  list: { gap: 10, padding: 16, width: '100%', maxWidth: 480 },
  card: {
    minHeight: 75,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  gridIcon: { width: 43, height: 43, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cardCopy: { flex: 1, gap: 3 },
  size: { fontFamily: 'NDS12', fontSize: 15 },
  meta: { fontFamily: 'NDS12', fontSize: 9 },
  solvedCount: { alignItems: 'center', minWidth: 44 },
  solvedLabel: { fontFamily: 'NDS12', fontSize: 7 },
  solved: { fontFamily: 'NDS12', fontSize: 14 },
});
