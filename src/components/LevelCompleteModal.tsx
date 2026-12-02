import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { colors } from '../theme';

export interface ModalAction {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface Props {
  visible: boolean;
  title: string;
  subtitle?: string;
  actions: ModalAction[];
}

export default function LevelCompleteModal({ visible, title, subtitle, actions }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <View style={styles.actions}>
            {actions.map((action) => (
              <Button
                key={action.title}
                title={action.title}
                onPress={action.onPress}
                variant={action.variant}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(5,7,20,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: colors.panel, borderRadius: 24, padding: 24, alignItems: 'center', gap: 8 },
  emoji: { fontSize: 44 },
  title: { color: colors.text, fontSize: 26, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 15, marginBottom: 8 },
  actions: { gap: 10, marginTop: 8, alignSelf: 'stretch', alignItems: 'center' },
});
