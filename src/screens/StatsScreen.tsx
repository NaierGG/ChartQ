import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Metric } from '../components/Metric';
import { ScreenHeader } from '../components/ScreenHeader';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';

export function StatsScreen() {
  const { stats } = usePlayer();
  const winRate = stats.totalRounds ? Math.round((stats.wins / stats.totalRounds) * 100) : 0;
  const recent = [...stats.history].slice(-18);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ScreenHeader eyebrow="YOUR EDGE" title="Stats" />

      <View style={styles.scoreHero}>
        <View>
          <Text style={styles.scoreLabel}>LIFETIME WIN RATE</Text>
          <Text style={styles.scoreValue}>{stats.totalRounds ? `${winRate}%` : '—'}</Text>
        </View>
        <View style={styles.roundBadge}>
          <Text style={styles.roundValue}>{stats.totalRounds}</Text>
          <Text style={styles.roundLabel}>ROUNDS</Text>
        </View>
      </View>

      <View style={styles.metricGrid}>
        <View style={styles.metricCard}><Metric accent={colors.green} label="WINS" value={`${stats.wins}`} /></View>
        <View style={styles.metricCard}><Metric accent={colors.red} label="LOSSES" value={`${stats.losses}`} /></View>
        <View style={styles.metricCard}><Metric accent={colors.amber} label="CURRENT STREAK" value={`${stats.currentStreak}`} /></View>
        <View style={styles.metricCard}><Metric label="BEST STREAK" value={`${stats.bestStreak}`} /></View>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Recent performance</Text>
          <Text style={styles.sectionMeta}>Last {Math.max(recent.length, 0)} predictions</Text>
        </View>
        <View style={styles.legend}>
          <View style={[styles.legendDot, { backgroundColor: colors.green }]} /><Text style={styles.legendText}>W</Text>
          <View style={[styles.legendDot, { backgroundColor: colors.red }]} /><Text style={styles.legendText}>L</Text>
        </View>
      </View>
      <View style={styles.historyChart}>
        {recent.length ? recent.map((won, index) => (
          <View key={index} style={styles.historySlot}>
            <View style={[styles.historyBar, { height: won ? 58 : 31, backgroundColor: won ? colors.green : colors.red }]} />
          </View>
        )) : (
          <View style={styles.emptyState}>
            <Ionicons color={colors.textDim} name="analytics-outline" size={24} />
            <Text style={styles.emptyText}>Complete a round to start your history.</Text>
          </View>
        )}
      </View>

      <View style={styles.xpRow}>
        <View style={styles.xpIcon}><Text style={styles.xpLetters}>XP</Text></View>
        <View style={styles.xpCopy}><Text style={styles.xpTitle}>Total experience</Text><Text style={styles.xpMeta}>Earned from correct calls</Text></View>
        <Text style={styles.xpValue}>{stats.totalXp.toLocaleString()}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28 },
  scoreHero: { marginTop: 21, paddingVertical: 24, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 21, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  scoreLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  scoreValue: { color: colors.text, fontSize: 48, lineHeight: 54, fontWeight: '900', letterSpacing: -2, marginTop: 5 },
  roundBadge: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purpleMuted, borderWidth: 1, borderColor: '#453268' },
  roundValue: { color: colors.purpleBright, fontSize: 22, fontWeight: '900' },
  roundLabel: { color: '#8F7BAE', fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginTop: 2 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginTop: 12 },
  metricCard: { width: '50%', padding: 14, minHeight: 82, borderWidth: 5, borderColor: colors.background, borderRadius: 17, backgroundColor: colors.backgroundRaised },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 26, marginBottom: 12 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  sectionMeta: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 5 },
  legendText: { color: colors.textDim, fontSize: 9, fontWeight: '800' },
  historyChart: { height: 105, paddingHorizontal: 11, paddingVertical: 13, flexDirection: 'row', alignItems: 'flex-end', gap: 5, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft },
  historySlot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  historyBar: { width: '100%', maxWidth: 13, alignSelf: 'center', borderRadius: 4, opacity: 0.82 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 7 },
  emptyText: { color: colors.textDim, fontSize: 11 },
  xpRow: { flexDirection: 'row', alignItems: 'center', marginTop: 13, padding: 14, borderRadius: 16, backgroundColor: colors.backgroundRaised },
  xpIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purpleMuted },
  xpLetters: { color: colors.purpleBright, fontSize: 10, fontWeight: '900' },
  xpCopy: { flex: 1, marginLeft: 10 },
  xpTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  xpMeta: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  xpValue: { color: colors.purpleBright, fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
});
