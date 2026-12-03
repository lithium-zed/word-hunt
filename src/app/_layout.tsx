import '../../global.css';
import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import SoundProvider from '../audio/SoundProvider';
import { ProgressProvider } from '../state/ProgressContext';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ProgressProvider>
        <SoundProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
              animationDuration: 260,
            }}
          >
            <Stack.Screen name="game" options={{ animation: 'fade_from_bottom' }} />
          </Stack>
        </SoundProvider>
      </ProgressProvider>
    </GestureHandlerRootView>
  );
}
