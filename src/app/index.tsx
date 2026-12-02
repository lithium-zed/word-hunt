import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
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
      <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.logoWrap}>
        <Text style={styles.logo}>{APP_NAME.toUpperCase()}</Text>
        <Text style={styles.tag}>Find all the hidden words</Text>
      </Animated.View>

      <View style={styles.buttons}>
        <Animated.View entering={FadeInDown.delay(150).springify().damping(14)}>
          <Button title={`Play  •  Level ${highestLevel}`} onPress={() => router.push('/levels')} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(230).springify().damping(14)}>
          <Button title="Unlimited" variant="secondary" onPress={() => router.push('/unlimited')} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(310).springify().damping(14)}>
          <Button title="Settings" variant="secondary" onPress={() => router.push('/settings')} />
        </Animated.View>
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
