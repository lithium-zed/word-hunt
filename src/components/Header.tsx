import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, RefreshCw } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { playSfx } from '../audio/sound';
import NdsText from './NdsText';

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onRestart?: () => void;
}

export default function Header({ title, subtitle, onBack, onRestart }: Props) {
  const goBack = useGoBack();
  return (
    <View style={styles.container}>
      <View className="flex-row items-center" style={styles.row}>
        <Pressable
          onPress={() => {
            playSfx('back');
            (onBack ?? goBack)();
          }}
          hitSlop={12}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={21} color="#151515" strokeWidth={2.7} />
        </Pressable>
        <View style={styles.copy}>
          <NdsText numberOfLines={1} className="text-center text-nds-14 font-nds-black text-white">
            {title}
          </NdsText>
          {subtitle ? (
            <NdsText numberOfLines={1} className="text-center text-nds-8 tracking-nds-label text-white/80">
              {subtitle}
            </NdsText>
          ) : null}
        </View>
        {onRestart ? (
          <Pressable
            onPress={() => {
              playSfx('tap');
              onRestart();
            }}
            hitSlop={12}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Restart puzzle"
          >
            <RefreshCw size={18} color="#151515" strokeWidth={2.7} />
          </Pressable>
        ) : (
          <View style={styles.side} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: 50,
    marginBottom: 16,
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#30baf3',
    borderBottomWidth: 4,
    borderBottomColor: '#111111',
  },
  row: { width: '100%', paddingHorizontal: 12, paddingVertical: 7, gap: 10 },
  side: { width: 40, height: 40 },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#dffbfc',
    borderWidth: 3,
    borderColor: '#111111',
    borderRadius: 2,
    shadowColor: '#087687',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  copy: { flex: 1, minWidth: 0, alignItems: 'center' },
});
