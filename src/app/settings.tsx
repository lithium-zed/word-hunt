import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Lightbulb, Monitor, Moon, Palette, Sun, Volume2, VolumeX, Zap } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'nativewind';
import Button from '../components/Button';
import { LoopingBackground } from '../components/DesignTextures';
import Header from '../components/Header';
import NdsText from '../components/NdsText';
import { useProgress, type Settings } from '../state/ProgressContext';
import { playSfx, setSfxEnabled } from '../audio/sound';
import { colors } from '../theme';

function confirmReset(onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('This will reset your entire progress. Are you sure you want to continue?')) {
      onYes();
    }
    return;
  }
  Alert.alert(
    'Reset progress',
    'This will reset your entire progress. Are you sure you want to continue?',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: onYes },
    ]
  );
}

export default function SettingsScreen() {
  const { settings, hintCharges, setSetting, setTheme, resetProgress } = useProgress();
  const { colorScheme } = useColorScheme();
  const [done, setDone] = useState(false);
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <LoopingBackground opacity={isDark ? 0.06 : 0.18} />
      <Header title="SETTINGS" subtitle="TUNE THE GAME TO YOUR STYLE" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, isDark && styles.darkPanel]}>
          <View className="flex-row items-center" style={styles.sectionTitle}>
            <Palette size={17} color={isDark ? '#6dd4ff' : '#006699'} />
            <NdsText className="text-nds-11 font-nds-black text-nds-text dark:text-nds-dark-text">
              APPEARANCE
            </NdsText>
          </View>
          <View style={styles.appearanceCopy}>
            <NdsText className="text-nds-12 font-nds-black text-nds-text dark:text-nds-dark-text">
              Color theme
            </NdsText>
            <NdsText className="text-nds-8 text-nds-muted dark:text-nds-dark-muted">
              Choose how Word Hunt looks
            </NdsText>
          </View>
          <View className="flex-row" style={styles.themeRow}>
            {THEMES.map(({ key, label, Icon }) => {
              const selected = settings.theme === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    playSfx('tap');
                    setTheme(key);
                  }}
                  style={[
                    styles.themeChoice,
                    isDark && styles.darkThemeChoice,
                    selected && styles.selectedTheme,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${label} appearance`}
                >
                  <Icon size={18} color={selected ? '#087485' : isDark ? '#d2d7da' : '#51565a'} />
                  <NdsText
                    className={
                      selected
                        ? 'text-nds-8 font-nds-black text-[#087485]'
                        : 'text-nds-8 text-nds-text dark:text-nds-dark-text'
                    }
                  >
                    {label}
                  </NdsText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.section, isDark && styles.darkPanel]}>
          <View className="flex-row items-center" style={styles.sectionTitle}>
            <Volume2 size={17} color={isDark ? '#6dd4ff' : '#006699'} />
            <NdsText className="text-nds-11 font-nds-black text-nds-text dark:text-nds-dark-text">
              GAME FEEDBACK
            </NdsText>
          </View>
          <SettingRow
            label="Sound effects"
            description="Letter taps and celebrations"
            value={settings.sound}
            Icon={Volume2}
            accent="#168fde"
            isDark={isDark}
            onChange={(value) => {
              setSfxEnabled(value);
              playSfx(value ? 'toggleOn' : 'toggleOff');
              setSetting('sound', value);
            }}
          />
          <SettingRow
            label="Music"
            description="Background soundtrack"
            value={settings.music}
            Icon={settings.music ? Volume2 : VolumeX}
            accent="#7355c5"
            isDark={isDark}
            onChange={(value) => {
              playSfx(value ? 'toggleOn' : 'toggleOff');
              setSetting('music', value);
            }}
          />
          <SettingRow
            label="Vibration"
            description="Haptic feedback on matches"
            value={settings.haptics}
            Icon={Zap}
            accent="#e64c61"
            isDark={isDark}
            onChange={(value) => {
              playSfx(value ? 'toggleOn' : 'toggleOff');
              setSetting('haptics', value);
            }}
          />
          <View
            className="flex-row items-center"
            style={[styles.row, isDark && styles.darkRow]}
            accessibilityLabel={`${hintCharges} hint charges`}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.markerGold }]}>
              <Lightbulb size={18} color="#ffffff" strokeWidth={2.5} />
            </View>
            <View style={styles.rowCopy}>
              <NdsText className="text-nds-11 font-nds-bold text-nds-text dark:text-nds-dark-text">
                Hint charges
              </NdsText>
              <NdsText className="text-nds-7 text-nds-muted dark:text-nds-dark-muted">
                Available for Peek and Reveal
              </NdsText>
            </View>
            <NdsText className="text-nds-12 font-nds-black text-nds-text dark:text-nds-dark-text">
              {hintCharges}
            </NdsText>
          </View>
        </View>

        <View style={styles.resetArea}>
          <Button
            title="RESET PROGRESS"
            variant="danger"
            onPress={() =>
              confirmReset(() => {
                resetProgress();
                setDone(true);
              })
            }
          />
          {done && (
            <NdsText accessibilityRole="alert" className="text-center text-nds-10 font-nds-black text-nds-mint">
              PROGRESS RESET
            </NdsText>
          )}
        </View>

        <NdsText className="mt-auto px-6 pb-3 text-center text-nds-8 text-nds-muted dark:text-nds-dark-muted">
          UI sounds: “UI Utility Pack Vol 1” by JC Sounds, licensed under CC BY 4.0
          (creativecommons.org/licenses/by/4.0). Sounds were edited (trimmed, resampled, pitch-shifted).
        </NdsText>
      </ScrollView>
    </SafeAreaView>
  );
}

const THEMES: { key: Settings['theme']; label: string; Icon: typeof Sun }[] = [
  { key: 'light', label: 'LIGHT', Icon: Sun },
  { key: 'dark', label: 'DARK', Icon: Moon },
  { key: 'system', label: 'SYSTEM', Icon: Monitor },
];

function SettingRow({
  label,
  description,
  value,
  Icon,
  accent,
  isDark,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  Icon: typeof Volume2;
  accent: string;
  isDark: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View className="flex-row items-center" style={[styles.row, isDark && styles.darkRow]}>
      <View style={[styles.settingIcon, { backgroundColor: accent }]}>
        <Icon size={18} color="#ffffff" strokeWidth={2.5} />
      </View>
      <View style={styles.rowCopy}>
        <NdsText className="text-nds-11 font-nds-bold text-nds-text dark:text-nds-dark-text">
          {label}
        </NdsText>
        <NdsText className="text-nds-7 text-nds-muted dark:text-nds-dark-muted">
          {description}
        </NdsText>
      </View>
      <Pressable
        onPress={() => onChange(!value)}
        style={[styles.toggle, isDark && styles.darkToggle, value && styles.toggleOn]}
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        accessibilityLabel={label}
      >
        <View style={[styles.toggleKnob, value && styles.toggleKnobOn]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: 'transparent' },
  scroll: { flex: 1, width: '100%' },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: 8,
  },
  section: {
    width: '92%',
    maxWidth: 390,
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#ffffff',
    borderWidth: 4,
    borderColor: '#4a4a4a',
    borderRadius: 2,
    shadowColor: '#9c9c9c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  darkPanel: { backgroundColor: '#24282c', borderColor: '#696e72', shadowColor: '#050505' },
  sectionTitle: { gap: 7, marginBottom: 10 },
  appearanceCopy: { marginBottom: 10, gap: 2 },
  themeRow: { gap: 6 },
  themeChoice: {
    flex: 1,
    minHeight: 55,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: '#f1f1f1',
    borderWidth: 2,
    borderColor: '#a9abad',
    borderRadius: 2,
  },
  darkThemeChoice: { backgroundColor: '#1b1f22', borderColor: '#696e72' },
  selectedTheme: { backgroundColor: '#dffbfc', borderColor: '#087485' },
  row: {
    minHeight: 61,
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
  },
  darkRow: { borderBottomColor: '#50575b' },
  settingIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#252525',
    borderRadius: 2,
  },
  rowCopy: { flex: 1, minWidth: 0, gap: 1 },
  toggle: {
    width: 43,
    height: 25,
    justifyContent: 'center',
    padding: 2,
    backgroundColor: '#d1d1d1',
    borderWidth: 2,
    borderColor: '#4a4a4a',
    borderRadius: 2,
  },
  darkToggle: { backgroundColor: '#50575b', borderColor: '#858585' },
  toggleOn: { backgroundColor: '#168fde' },
  toggleKnob: { width: 15, height: 15, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#222222' },
  toggleKnobOn: { alignSelf: 'flex-end' },
  resetArea: { alignItems: 'center', gap: 10, marginTop: 10 },
});
