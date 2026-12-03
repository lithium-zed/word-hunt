import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Music2, Moon, Palette, Sun, Volume2, Vibrate, Zap } from 'lucide-react-native';
import Button from '../components/Button';
import Header from '../components/Header';
import { PanelTexture } from '../components/SurfaceTextures';
import { useProgress } from '../state/ProgressContext';
import { playSfx, setSfxEnabled } from '../audio/sound';
import type { ThemeMode } from '../theme';

const THEME_OPTIONS: { key: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { key: 'light', label: 'Light', Icon: Sun },
  { key: 'dark', label: 'Dark', Icon: Moon },
  { key: 'system', label: 'System', Icon: Zap },
];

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
  const { settings, setSetting, setTheme, resetProgress, palette } = useProgress();
  const [done, setDone] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Palette size={17} color={palette.accentDark} />
            <Text style={[styles.sectionText, { color: palette.text }]}>APPEARANCE</Text>
          </View>
          <View style={[styles.panel, { backgroundColor: palette.panel, borderColor: palette.dark }]}>
            <PanelTexture isDark={palette.isDark} />
            <Text style={[styles.label, { color: palette.text }]}>Color theme</Text>
            <Text style={[styles.description, { color: palette.muted }]}>Choose how Word Hunt looks</Text>
            <View style={[styles.themeControl, { borderColor: palette.dark }]}>
              {THEME_OPTIONS.map(({ key, label, Icon }) => {
                const selected = settings.theme === key;
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    aria-checked={selected}
                    onPress={() => setTheme(key)}
                    style={({ pressed }) => [
                      styles.themeOption,
                      { backgroundColor: selected ? palette.accent : palette.panelLight },
                      selected && styles.selectedTheme,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon size={15} color={selected ? palette.dark : palette.muted} strokeWidth={2.5} />
                    <Text style={[styles.themeLabel, { color: selected ? palette.dark : palette.text }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Volume2 size={17} color={palette.accentDark} />
            <Text style={[styles.sectionText, { color: palette.text }]}>GAME FEEDBACK</Text>
          </View>
          <View style={[styles.panel, styles.feedbackPanel, { backgroundColor: palette.panel, borderColor: palette.dark }]}>
            <PanelTexture isDark={palette.isDark} />
            <SettingRow
              label="Sound effects"
              description="Taps and celebrations"
              icon={<Volume2 size={18} color={palette.accentDark} />}
              value={settings.sound}
              palette={palette}
              onChange={(value) => {
                if (value) setSfxEnabled(true);
                playSfx(value ? 'toggleOn' : 'toggleOff');
                setSetting('sound', value);
              }}
            />
            <SettingRow
              label="Music"
              description="Background soundtrack"
              icon={<Music2 size={18} color="#A85CC7" />}
              value={settings.music}
              palette={palette}
              onChange={(value) => {
                playSfx(value ? 'toggleOn' : 'toggleOff');
                setSetting('music', value);
              }}
            />
            <SettingRow
              label="Vibration"
              description="Haptic feedback on matches"
              icon={<Vibrate size={18} color="#E9537F" />}
              value={settings.haptics}
              palette={palette}
              onChange={(value) => {
                playSfx(value ? 'toggleOn' : 'toggleOff');
                setSetting('haptics', value);
              }}
            />
          </View>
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
        {done && <Text style={[styles.done, { color: palette.goodDark }]}>PROGRESS RESET ✓</Text>}
        <Text style={[styles.credits, { color: palette.muted }]}>
          WORD HUNT · UI SOUNDS LICENSED UNDER CC BY 4.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  label,
  description,
  icon,
  value,
  palette,
  onChange,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  value: boolean;
  palette: ReturnType<typeof useProgress>['palette'];
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={[styles.row, { borderBottomColor: palette.line }]}>
      <View style={[styles.settingIcon, { backgroundColor: palette.panelLight, borderColor: palette.line }]}>{icon}</View>
      <View style={styles.rowCopy}>
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
        <Text style={[styles.description, { color: palette.muted }]}>{description}</Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityState={{ checked: value }}
        aria-checked={value}
        onPress={() => onChange(!value)}
        style={[styles.toggle, { backgroundColor: value ? palette.accent : palette.panelLight, borderColor: palette.dark }]}
      >
        <View
          style={[
            styles.toggleKnob,
            { backgroundColor: palette.panel, borderColor: palette.dark },
            value && styles.toggleKnobOn,
          ]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { alignItems: 'center', gap: 18, padding: 16, paddingBottom: 24 },
  section: { width: '100%', maxWidth: 448, gap: 8 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 2 },
  sectionText: { fontFamily: 'NDS12', fontSize: 11, letterSpacing: 0.6 },
  panel: { padding: 12, borderWidth: 2, borderBottomWidth: 4, borderRadius: 2, overflow: 'hidden' },
  feedbackPanel: { paddingTop: 2, paddingBottom: 2 },
  label: { fontFamily: 'NDS12', fontSize: 13 },
  description: { fontFamily: 'NDS12', fontSize: 9, marginTop: 3 },
  themeControl: { flexDirection: 'row', marginTop: 12, borderWidth: 2, padding: 3, gap: 3 },
  themeOption: { flex: 1, flexDirection: 'row', gap: 5, justifyContent: 'center', alignItems: 'center', paddingVertical: 9 },
  selectedTheme: { borderWidth: 1, borderColor: '#10202C' },
  pressed: { transform: [{ translateY: 1 }] },
  themeLabel: { fontFamily: 'NDS12', fontSize: 9 },
  row: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1 },
  settingIcon: { width: 36, height: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1 },
  toggle: { width: 48, height: 28, borderWidth: 2, alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 3 },
  toggleKnob: { width: 18, height: 18, borderWidth: 1 },
  toggleKnobOn: { alignSelf: 'flex-end' },
  done: { fontFamily: 'NDS12', fontSize: 11 },
  credits: { fontFamily: 'NDS12', fontSize: 8, textAlign: 'center', marginTop: 2 },
});
