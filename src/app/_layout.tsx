import '../../global.css';
import React, { useEffect, useState } from 'react';
import { Appearance, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeOut, useReducedMotion } from 'react-native-reanimated';
import { useColorScheme } from 'nativewind';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import SoundProvider from '../audio/SoundProvider';
import { ProgressProvider, useProgress } from '../state/ProgressContext';
import {
  LoopingBackground,
  LoopingBackgroundProvider,
  StatusStripArtwork,
} from '../components/DesignTextures';
import NdsText from '../components/NdsText';
import WordHuntLogo from '../components/WordHuntLogo';

function SplashScreen({ reducedMotion, isDark }: { reducedMotion: boolean; isDark: boolean }) {
  return (
    <Animated.View
      exiting={FadeOut.duration(reducedMotion ? 0 : 180)}
      style={[styles.splash, isDark && styles.darkSplash]}
      accessibilityRole="progressbar"
      accessibilityLabel="Word Hunt is loading"
    >
      <LoopingBackground opacity={isDark ? 0.08 : 0.28} />
      <View style={styles.splashContent}>
        <WordHuntLogo width="100%" height={128} />
        <NdsText className="mt-10 text-center text-nds-9 tracking-nds-label text-[#243249] dark:text-nds-dark-text">
          INITIALIZING LETTER GRID
        </NdsText>
        <NdsText className="mt-1 text-center text-nds-12 font-nds-black text-[#0078b4] dark:text-nds-dark-cyan">
          READY TO SEARCH
        </NdsText>
        <View className="mt-4 flex-row gap-1 border-2 border-[#111] bg-[#d4d6d7] p-1">
          {Array.from({ length: 8 }, (_, index) => (
            <View
              key={index}
              className="h-3 flex-1 border border-[#0879a9] bg-[#30baf3]"
              style={{ opacity: reducedMotion ? 1 : Math.min(1, (index + 2) / 8) }}
            />
          ))}
        </View>
        <NdsText className="mt-3 text-center text-nds-7 tracking-nds-caps text-[#5d6268] dark:text-nds-dark-muted">
          WORD HUNT OS · V1.0
        </NdsText>
      </View>
    </Animated.View>
  );
}

function AppShell() {
  const { settings, ready } = useProgress();
  const { colorScheme: activeScheme, setColorScheme } = useColorScheme();
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() =>
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'
  );
  const selectedScheme =
    settings.theme === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : settings.theme;
  const reducedMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useFonts({
    NDS12: require('../../assets/fonts/NDS12.ttf'),
  });
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme: scheme }) => {
      setSystemScheme(scheme === 'dark' ? 'dark' : 'light');
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (ready) setColorScheme(selectedScheme);
  }, [ready, selectedScheme, setColorScheme]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), reducedMotion ? 500 : 2400);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  if (fontError) throw fontError;
  if (!fontsLoaded) return null;

  const isDesktop = width > 480;
  const isDark = activeScheme === 'dark';

  return (
    <SafeAreaView
      edges={['top']}
      className="flex-1 bg-hex-c9e8ed dark:bg-hex-101923"
      style={[styles.safeArea, isDark ? styles.darkBackground : styles.lightBackground]}
    >
      <View
        className="flex-1 items-center justify-center bg-hex-c9e8ed dark:bg-hex-101923"
        style={isDark ? styles.darkBackground : styles.lightBackground}
      >
        <View
          style={[
            styles.device,
            isDark ? styles.darkDevice : styles.lightDevice,
            isDesktop && styles.desktopDevice,
          ]}
        >
          <View style={styles.statusBar}>
            <StatusStripArtwork />
          </View>
          <View style={styles.routeFrame}>
            {showSplash ? (
              <SplashScreen reducedMotion={Boolean(reducedMotion)} isDark={isDark} />
            ) : (
              <Stack
                screenOptions={{
                  headerShown: false,
                  headerBackVisible: false,
                  contentStyle: { backgroundColor: isDark ? '#171a1d' : '#f7f7f7' },
                  animation: 'slide_from_right',
                  animationDuration: 260,
                }}
              >
                <Stack.Screen name="game" options={{ animation: 'fade_from_bottom' }} />
              </Stack>
            )}
          </View>
          <StatusBar style="light" />
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <LoopingBackgroundProvider>
        <ProgressProvider>
          <SoundProvider>
            <AppShell />
          </SoundProvider>
        </ProgressProvider>
      </LoopingBackgroundProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  lightBackground: { backgroundColor: '#c9e8ed' },
  darkBackground: { backgroundColor: '#101923' },
  device: {
    width: '100%',
    maxWidth: 430,
    maxHeight: 880,
    flex: 1,
    overflow: 'hidden',
  },
  lightDevice: { backgroundColor: '#f7f7f7' },
  darkDevice: { backgroundColor: '#171a1d' },
  desktopDevice: {
    borderWidth: 5,
    borderColor: '#4a4a4a',
    borderRadius: 7,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 12,
  },
  statusBar: {
    height: 40,
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#30baf3',
    borderBottomWidth: 4,
    borderBottomColor: '#111111',
  },
  routeFrame: {
    flex: 1,
    overflow: 'hidden',
  },
  splash: {
    ...StyleSheet.absoluteFill,
    zIndex: 30,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 28,
    backgroundColor: '#eefbff',
    borderWidth: 4,
    borderColor: '#111111',
  },
  darkSplash: { backgroundColor: '#101923', borderColor: '#858585' },
  splashContent: {
    width: '100%',
    maxWidth: 310,
    alignItems: 'stretch',
  },
});
