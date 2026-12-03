import React, { useEffect, useMemo, useState } from 'react';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import BootSplash from '../components/BootSplash';
import { AMBIENT_TEXTURE_TILE_SIZE, AmbientScreenTexture } from '../components/SurfaceTextures';
import SoundProvider from '../audio/SoundProvider';
import { ProgressProvider, useProgress } from '../state/ProgressContext';

const SYSTEM_BAR_HEIGHT = 28;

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
  const navigationTheme = useMemo(() => {
    const theme = palette.isDark ? DarkTheme : DefaultTheme;
    return { ...theme, colors: { ...theme.colors, background: 'transparent' } };
  }, [palette.isDark]);
  const textureOffset = useSharedValue(0);
  const textureStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: textureOffset.value }, { translateY: textureOffset.value }],
  }));

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      setShowSplash(false);
      finishBoot();
    }, reducedMotion ? 500 : 2400);
    return () => clearTimeout(timer);
  }, [finishBoot, ready, reducedMotion]);

  /* eslint-disable react-hooks/immutability */
  useEffect(() => {
    if (reducedMotion) return;
    textureOffset.value = withRepeat(
      withTiming(AMBIENT_TEXTURE_TILE_SIZE, { duration: 22000, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(textureOffset);
  }, [reducedMotion, textureOffset]);
  /* eslint-enable react-hooks/immutability */

  return (
    <View style={[styles.backdrop, { backgroundColor: palette.exterior }]}>
      <View style={[styles.device, { backgroundColor: palette.screen, borderColor: palette.dark }]}>
        <StatusBar style={palette.isDark ? 'light' : 'dark'} />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ambientTexture,
            { opacity: palette.isDark ? 0.08 : 0.12 },
            textureStyle,
          ]}
        >
          <AmbientScreenTexture isDark={palette.isDark} />
        </Animated.View>
        <View style={[styles.systemBar, { backgroundColor: palette.accent, borderBottomColor: palette.dark }]} />
        <ThemeProvider value={navigationTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
              animation: 'slide_from_right',
              animationDuration: 260,
            }}
          >
            <Stack.Screen name="game" options={{ animation: 'fade_from_bottom' }} />
          </Stack>
        </ThemeProvider>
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
  ambientTexture: {
    position: 'absolute',
    top: SYSTEM_BAR_HEIGHT - AMBIENT_TEXTURE_TILE_SIZE,
    left: -AMBIENT_TEXTURE_TILE_SIZE,
    right: -AMBIENT_TEXTURE_TILE_SIZE,
    bottom: -AMBIENT_TEXTURE_TILE_SIZE,
  },
  systemBar: { height: SYSTEM_BAR_HEIGHT, borderBottomWidth: 2 },
});
