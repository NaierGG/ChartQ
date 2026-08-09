import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export function Metric({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <View style={styles.metric}>
      <Text numberOfLines={1} style={[styles.value, accent ? { color: accent } : null]}>{value}</Text>
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: { flex: 1, minWidth: 66 },
  value: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '600', marginTop: 3 },
});
