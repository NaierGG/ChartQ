import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View accessibilityLabel="ChartQ" style={styles.row}>
      {!compact && <Text style={styles.chart}>Chart</Text>}
      <View style={[styles.qMark, compact && styles.qMarkCompact]}>
        <Text style={[styles.q, compact && styles.qCompact]}>Q</Text>
        <View style={styles.cut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  chart: { color: colors.text, fontSize: 25, fontWeight: '800', letterSpacing: -1.1 },
  qMark: {
    width: 29,
    height: 29,
    marginLeft: 1,
    borderRadius: 10,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  qMarkCompact: { width: 32, height: 32, marginLeft: 0 },
  q: { color: colors.text, fontSize: 21, lineHeight: 25, fontWeight: '900' },
  qCompact: { fontSize: 22 },
  cut: {
    position: 'absolute',
    width: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.background,
    right: 3,
    bottom: 4,
    transform: [{ rotate: '45deg' }],
  },
});
