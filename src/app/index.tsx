import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Button from '../components/Button';
import { useProgress } from '../state/ProgressContext';
import { APP_NAME, colors } from '../theme';

export default function HomeScreen() {
  const router = useRouter();
  const { highestLevel } = useProgress();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.logoWrap}>
        <Text style={styles.logo}>{APP_NAME.toUpperCase()}</Text>
        <Text style={styles.tag}>Find all the hidden words</Text>
      </View>

      <View style={styles.buttons}>
        <Button title={`Play  •  Level ${highestLevel}`} onPress={() => router.push('/levels')} />
        <Button title="Unlimited" variant="secondary" onPress={() => router.push('/unlimited')} />
        <Button title="Settings" variant="secondary" onPress={() => router.push('/settings')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 48 },
  logoWrap: { alignItems: 'center', gap: 8 },
  logo: { color: colors.text, fontSize: 44, fontWeight: '900', letterSpacing: 4, textAlign: 'center' },
  tag: { color: colors.muted, fontSize: 16 },
  buttons: { gap: 14, alignItems: 'center' },
});
