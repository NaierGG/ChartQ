import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Brand } from '../components/Brand';
import { Metric } from '../components/Metric';
import { PrimaryButton } from '../components/PrimaryButton';
import { GAME_CONFIG } from '../config/gameConfig';
import { levelFromXp } from '../domain/scoring';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';

export function HomeScreen({ onPlay }: { onPlay: () => void }) {
  const { profile, stats } = usePlayer();
  const level = levelFromXp(stats.totalXp);
  const difficulty = GAME_CONFIG.difficulty[profile.preferredDifficulty];

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Brand />
        <View style={styles.levelPill}><Text style={styles.levelText}>LV {level.level}</Text></View>
      </View>

      <View style={styles.greeting}>
        <Text style={styles.eyebrow}>READY WHEN YOU ARE</Text>
        <Text style={styles.title}>Read the chart.{`\n`}Trust your call.</Text>
        <Text style={styles.subtitle}>No ticker. No date. Just price action.</Text>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}><Ionicons color={colors.purpleBright} name="pulse" size={27} /></View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroLabel}>NEXT CHALLENGE</Text>
            <Text style={styles.heroTitle}>{difficulty.label} · {difficulty.horizonDays}D prediction</Text>
          </View>
          <Text style={styles.heroXp}>+{difficulty.baseXp} XP</Text>
        </View>
        <View style={styles.mockChart}>
          {[18, 28, 23, 38, 31, 46, 42, 58, 51, 64, 57, 71, 65, 76].map((height, index) => (
            <View
              key={index}
              style={[
                styles.mockCandle,
                { height, backgroundColor: index % 3 === 0 ? colors.red : colors.green },
              ]}
            />
          ))}
        </View>
        <PrimaryButton accessibilityLabel="Start ChartQ round" icon="play" label="START ROUND" onPress={onPlay} />
      </View>

      <View style={styles.metrics}>
        <Metric accent={colors.amber} label="CURRENT STREAK" value={`${stats.currentStreak}`} />
        <View style={styles.divider} />
        <Metric label="WIN RATE" value={stats.totalRounds ? `${Math.round((stats.wins / stats.totalRounds) * 100)}%` : '—'} />
        <View style={styles.divider} />
        <Metric accent={colors.purpleBright} label="TOTAL XP" value={stats.totalXp.toLocaleString()} />
      </View>

      <View style={styles.tipRow}>
        <Ionicons color={colors.textMuted} name="shield-checkmark-outline" size={18} />
        <Text style={styles.tipText}>Every round is historical. Identity stays hidden until your prediction is final.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 26 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  levelPill: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10, backgroundColor: colors.purpleMuted },
  levelText: { color: colors.purpleBright, fontSize: 11, fontWeight: '900', letterSpacing: 0.6 },
  greeting: { marginTop: 27, marginBottom: 22 },
  eyebrow: { color: colors.purpleBright, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 38, lineHeight: 42, fontWeight: '900', letterSpacing: -1.6, marginTop: 9 },
  subtitle: { color: colors.textMuted, fontSize: 13, marginTop: 11 },
  heroCard: { overflow: 'hidden', padding: 16, borderRadius: 22, borderWidth: 1, borderColor: '#33284D', backgroundColor: colors.surface },
  heroGlow: { position: 'absolute', width: 170, height: 170, borderRadius: 85, right: -70, top: -95, backgroundColor: colors.purpleMuted, opacity: 0.65 },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  heroIcon: { width: 45, height: 45, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purpleMuted },
  heroCopy: { flex: 1, marginLeft: 11 },
  heroLabel: { color: colors.textDim, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  heroTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 4 },
  heroXp: { color: colors.purpleBright, fontSize: 12, fontWeight: '900' },
  mockChart: { height: 92, marginVertical: 19, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border },
  mockCandle: { width: 3, borderRadius: 2, opacity: 0.82 },
  metrics: { flexDirection: 'row', alignItems: 'center', paddingVertical: 21, paddingHorizontal: 4 },
  divider: { width: 1, height: 30, backgroundColor: colors.border, marginHorizontal: 12 },
  tipRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 13, borderRadius: 14, backgroundColor: colors.backgroundRaised },
  tipText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 16 },
});
