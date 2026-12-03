import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import BootSplash from '../components/BootSplash';
import SoundProvider from '../audio/SoundProvider';
import { ProgressProvider, useProgress } from '../state/ProgressContext';

export default function RootLayout() {
  const [fontLoaded, fontError] = useFonts({ NDS12: require('../../assets/fonts/nds12/NDS12.ttf') });

  if (fontError) throw fontError;
  if (!fontLoaded) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <ProgressProvider>
        <SoundProvider>
          <ConsoleApp />
        </SoundProvider>
      </ProgressProvider>
    </GestureHandlerRootView>
  );
}

function ConsoleApp() {
  const { palette, finishBoot, ready } = useProgress();
  const [showSplash, setShowSplash] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      setShowSplash(false);
      finishBoot();
    }, reducedMotion ? 500 : 2400);
    return () => clearTimeout(timer);
  }, [finishBoot, ready, reducedMotion]);

  return (
    <View style={[styles.backdrop, { backgroundColor: palette.exterior }]}>
      <View style={[styles.device, { backgroundColor: palette.screen, borderColor: palette.dark }]}>
        <StatusBar style={palette.isDark ? 'light' : 'dark'} />
        <View style={[styles.systemBar, { backgroundColor: palette.accent, borderBottomColor: palette.dark }]}>
          <View style={styles.systemSpacer} />
          <Text style={styles.systemTitle}>PUZZLE SYSTEM</Text>
          <View style={styles.systemSpacer} />
        </View>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: palette.screen },
            animation: 'slide_from_right',
            animationDuration: 260,
          }}
        >
          <Stack.Screen name="game" options={{ animation: 'fade_from_bottom' }} />
        </Stack>
        {showSplash && <BootSplash />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#B9DDE1' },
  backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  device: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    overflow: 'hidden',
    borderWidth: 2,
    shadowColor: '#101B26',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
  systemBar: {
    height: 28,
    borderBottomWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  systemSpacer: { flex: 1 },
  systemTitle: { color: '#10202C', fontFamily: 'NDS12', fontSize: 10, letterSpacing: 1.5 },
});
