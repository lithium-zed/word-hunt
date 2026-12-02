import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import Header from '../components/Header';
import { useProgress } from '../state/ProgressContext';
import { playSfx, setSfxEnabled } from '../audio/sound';
import { colors } from '../theme';

function confirmReset(onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('Reset all progress? This cannot be undone.')) onYes();
    return;
  }
  Alert.alert('Reset progress', 'This erases your campaign levels and unlimited stats. Settings are kept.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Reset', style: 'destructive', onPress: onYes },
  ]);
}

export default function SettingsScreen() {
  const { settings, setSetting, resetProgress } = useProgress();
  const [done, setDone] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Settings" />
      <View style={styles.panel}>
        <Row
          label="Sound effects"
          value={settings.sound}
          onChange={(value) => {
            if (value) setSfxEnabled(true);
            playSfx(value ? 'toggleOn' : 'toggleOff');
            setSetting('sound', value);
          }}
        />
        <Row
          label="Music"
          value={settings.music}
          onChange={(value) => {
            playSfx(value ? 'toggleOn' : 'toggleOff');
            setSetting('music', value);
          }}
        />
        <Row
          label="Vibration"
          value={settings.haptics}
          onChange={(value) => {
            playSfx(value ? 'toggleOn' : 'toggleOff');
            setSetting('haptics', value);
          }}
        />
      </View>

      <Button
        title="Reset progress"
        variant="danger"
        onPress={() =>
          confirmReset(() => {
            resetProgress();
            setDone(true);
          })
        }
      />
      {done && <Text style={styles.done}>Progress reset ✓</Text>}

      <Text style={styles.credits}>
        UI sounds: “UI Utility Pack Vol 1” by JC Sounds, licensed under CC BY 4.0
        (creativecommons.org/licenses/by/4.0). Sounds were edited (trimmed, resampled, pitch-shifted).
      </Text>
    </SafeAreaView>
  );
}

function Row({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: '#555B80', true: colors.accent }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', gap: 24 },
  panel: { width: '100%', maxWidth: 480, backgroundColor: colors.panel, borderRadius: 18, padding: 8, marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14 },
  label: { color: colors.text, fontSize: 18, fontWeight: '700' },
  done: { color: colors.good, fontWeight: '800' },
  credits: { color: colors.muted, fontSize: 12, textAlign: 'center', paddingHorizontal: 24, marginTop: 'auto', marginBottom: 12 },
});
