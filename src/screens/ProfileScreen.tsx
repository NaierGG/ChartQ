import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DifficultySelector } from '../components/DifficultySelector';
import { ScreenHeader } from '../components/ScreenHeader';
import { levelFromXp } from '../domain/scoring';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';

export function ProfileScreen() {
  const { profile, stats, setHapticsEnabled, setPreferredDifficulty } = usePlayer();
  const level = levelFromXp(stats.totalXp);
  const winRate = stats.totalRounds ? Math.round((stats.wins / stats.totalRounds) * 100) : 0;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ScreenHeader eyebrow="PLAYER" title="Profile" />
      <View style={styles.identity}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{profile.username.slice(0, 1)}</Text><View style={styles.online} /></View>
        <View style={styles.identityCopy}>
          <Text style={styles.username}>{profile.username}</Text>
          <Text style={styles.joined}>CHARTQ PLAYER · LEVEL {level.level}</Text>
        </View>
      </View>

      <View style={styles.levelCard}>
        <View style={styles.levelRow}>
          <View><Text style={styles.levelLabel}>LEVEL {level.level}</Text><Text style={styles.levelTitle}>Chart Reader</Text></View>
          <Text style={styles.levelXp}>{stats.totalXp.toLocaleString()} <Text style={styles.levelXpMuted}>/ {level.nextLevelXp.toLocaleString()} XP</Text></Text>
        </View>
        <View style={styles.track}><View style={[styles.progress, { width: `${Math.max(2, Math.min(100, level.progress * 100))}%` }]} /></View>
      </View>

      <View style={styles.quickStats}>
        <View style={styles.quickStat}><Text style={styles.quickValue}>{stats.totalRounds}</Text><Text style={styles.quickLabel}>ROUNDS</Text></View>
        <View style={styles.quickDivider} />
        <View style={styles.quickStat}><Text style={styles.quickValue}>{stats.totalRounds ? `${winRate}%` : '—'}</Text><Text style={styles.quickLabel}>WIN RATE</Text></View>
        <View style={styles.quickDivider} />
        <View style={styles.quickStat}><Text style={styles.quickValue}>{stats.bestStreak}</Text><Text style={styles.quickLabel}>BEST STREAK</Text></View>
      </View>

      <Text style={styles.sectionLabel}>PREFERRED DIFFICULTY</Text>
      <DifficultySelector onChange={setPreferredDifficulty} value={profile.preferredDifficulty} />

      <Text style={styles.sectionLabel}>SETTINGS</Text>
      <View style={styles.settings}>
        <View style={styles.settingRow}>
          <View style={styles.settingIcon}><Ionicons color={colors.purpleBright} name="phone-portrait-outline" size={19} /></View>
          <View style={styles.settingCopy}><Text style={styles.settingTitle}>Haptic feedback</Text><Text style={styles.settingMeta}>Predictions, results and milestones</Text></View>
          <Switch
            accessibilityLabel="Haptic feedback"
            onValueChange={setHapticsEnabled}
            thumbColor={colors.text}
            trackColor={{ false: colors.surfaceRaised, true: colors.purple }}
            value={profile.hapticsEnabled}
          />
        </View>
        <View style={styles.rule} />
        <View style={styles.settingRow}>
          <View style={styles.settingIcon}><Ionicons color={colors.textMuted} name="lock-closed-outline" size={18} /></View>
          <View style={styles.settingCopy}><Text style={styles.settingTitle}>Local profile</Text><Text style={styles.settingMeta}>Progress is saved securely on this device</Text></View>
          <Ionicons color={colors.textDim} name="checkmark-circle" size={20} />
        </View>
      </View>

      <Text style={styles.disclaimer}>ChartQ is a historical prediction game. No real-money trading or investment advice.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 30 },
  identity: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  avatar: { width: 64, height: 64, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purple, borderWidth: 1, borderColor: colors.purpleBright },
  avatarText: { color: colors.text, fontSize: 25, fontWeight: '900' },
  online: { position: 'absolute', right: -2, bottom: -2, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.green, borderWidth: 3, borderColor: colors.background },
  identityCopy: { marginLeft: 14 },
  username: { color: colors.text, fontSize: 21, fontWeight: '900', letterSpacing: -0.4 },
  joined: { color: colors.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8, marginTop: 5 },
  levelCard: { marginTop: 20, padding: 16, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  levelRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  levelLabel: { color: colors.purpleBright, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  levelTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 4 },
  levelXp: { color: colors.text, fontSize: 11, fontWeight: '800' },
  levelXpMuted: { color: colors.textDim },
  track: { height: 7, marginTop: 16, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.surfaceRaised },
  progress: { height: '100%', borderRadius: 4, backgroundColor: colors.purple },
  quickStats: { flexDirection: 'row', alignItems: 'center', paddingVertical: 21 },
  quickStat: { flex: 1, alignItems: 'center' },
  quickValue: { color: colors.text, fontSize: 20, fontWeight: '900' },
  quickLabel: { color: colors.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 0.6, marginTop: 4 },
  quickDivider: { width: 1, height: 27, backgroundColor: colors.border },
  sectionLabel: { color: colors.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginTop: 10, marginBottom: 10 },
  settings: { overflow: 'hidden', borderRadius: 17, backgroundColor: colors.backgroundRaised, borderWidth: 1, borderColor: colors.borderSoft },
  settingRow: { minHeight: 68, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' },
  settingIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  settingCopy: { flex: 1, marginLeft: 11 },
  settingTitle: { color: colors.text, fontSize: 12, fontWeight: '800' },
  settingMeta: { color: colors.textMuted, fontSize: 9, marginTop: 3 },
  rule: { height: 1, backgroundColor: colors.borderSoft, marginLeft: 62 },
  disclaimer: { color: colors.textDim, fontSize: 9, lineHeight: 14, textAlign: 'center', marginHorizontal: 23, marginTop: 20 },
});
