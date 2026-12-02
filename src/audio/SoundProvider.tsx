import React, { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useProgress } from '../state/ProgressContext';
import { initAudio, setAppActive, setMusicEnabled, setSfxEnabled, unlockAudio } from './sound';

export default function SoundProvider({ children }: { children: React.ReactNode }) {
  const { settings, ready } = useProgress();

  useEffect(() => {
    initAudio();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      unlockAudio();
      return;
    }
    const unlock = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!ready) return;
    setSfxEnabled(settings.sound);
    setMusicEnabled(settings.music);
  }, [ready, settings.sound, settings.music]);

  return <>{children}</>;
}
