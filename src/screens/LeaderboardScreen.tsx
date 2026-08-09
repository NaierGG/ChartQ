import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ScreenHeader } from '../components/ScreenHeader';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';

type Period = 'Weekly' | 'Monthly' | 'All-Time';

const BASE_PLAYERS = [
  ['CandleFox', 12840], ['AlphaIris', 11620], ['WickRunner', 10890], ['NorthStar', 9725],
  ['DeltaJay', 8450], ['TapeReader', 7710], ['PurpleBull', 6940], ['QuietEdge', 6190],
] as const;

export function LeaderboardScreen() {
  const [period, setPeriod] = useState<Period>('Weekly');
  const { profile, stats } = usePlayer();
  const periods: Period[] = ['Weekly', 'Monthly', 'All-Time'];
  const factor = period === 'Weekly' ? 1 : period === 'Monthly' ? 3.6 : 11.2;
  const rows = useMemo(() => {
    const seeded: { username: string; xp: number; me: boolean }[] = BASE_PLAYERS.map(
      ([username, xp]) => ({ username, xp: Math.round(xp * factor), me: false }),
    );
    seeded.push({ username: profile.username, xp: stats.totalXp, me: true });
    return seeded.sort((a, b) => b.xp - a.xp);
  }, [factor, profile.username, stats.totalXp]);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ScreenHeader eyebrow="GLOBAL RANKINGS" title="Leaderboard" />
      <View style={styles.tabs}>
        {periods.map((item) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: period === item }}
            key={item}
            onPress={() => setPeriod(item)}
            style={[styles.tab, period === item && styles.tabSelected]}
          >
            <Text style={[styles.tabText, period === item && styles.tabTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.podium}>
        {[1, 0, 2].map((sourceIndex, displayIndex) => {
          const player = rows[sourceIndex];
          if (!player) return null;
          const first = sourceIndex === 0;
          return (
            <View key={player.username} style={[styles.podiumItem, first && styles.podiumFirst]}>
              {first && <Ionicons color={colors.amber} name="trophy" size={16} style={styles.crown} />}
              <View style={[styles.avatar, first && styles.avatarFirst]}><Text style={styles.avatarText}>{player.username.slice(0, 1)}</Text></View>
              <Text numberOfLines={1} style={styles.podiumName}>{player.username}</Text>
              <Text style={styles.podiumXp}>{player.xp.toLocaleString()} XP</Text>
              <View style={[styles.place, first && styles.placeFirst]}><Text style={styles.placeText}>{sourceIndex + 1}</Text></View>
            </View>
          );
        })}
      </View>

      <View style={styles.list}>
        {rows.slice(3).map((player, index) => (
          <View key={`${player.username}-${index}`} style={[styles.row, player.me && styles.meRow]}>
            <Text style={[styles.rank, player.me && styles.meText]}>{index + 4}</Text>
            <View style={[styles.smallAvatar, player.me && styles.meAvatar]}><Text style={styles.smallAvatarText}>{player.username.slice(0, 1)}</Text></View>
            <View style={styles.nameBlock}>
              <Text style={[styles.name, player.me && styles.meText]}>{player.username}</Text>
              {player.me && <Text style={styles.you}>YOU</Text>}
            </View>
            <Text style={[styles.rowXp, player.me && styles.meText]}>{player.xp.toLocaleString()} XP</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28 },
  tabs: { flexDirection: 'row', marginTop: 19, padding: 4, borderRadius: 14, backgroundColor: colors.surface },
  tab: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  tabSelected: { backgroundColor: colors.purpleMuted },
  tabText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  tabTextSelected: { color: colors.purpleBright },
  podium: { height: 185, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 5, paddingTop: 27 },
  podiumItem: { width: '30%', height: 128, alignItems: 'center', paddingTop: 15, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: colors.backgroundRaised, borderWidth: 1, borderBottomWidth: 0, borderColor: colors.borderSoft },
  podiumFirst: { height: 151, backgroundColor: '#171322', borderColor: '#3B2C59' },
  crown: { position: 'absolute', top: -21 },
  avatar: { width: 43, height: 43, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised },
  avatarFirst: { width: 49, height: 49, borderRadius: 25, backgroundColor: colors.purple },
  avatarText: { color: colors.text, fontSize: 17, fontWeight: '900' },
  podiumName: { maxWidth: '88%', color: colors.text, fontSize: 10, fontWeight: '800', marginTop: 8 },
  podiumXp: { color: colors.textMuted, fontSize: 8, fontWeight: '700', marginTop: 3 },
  place: { position: 'absolute', bottom: 8, width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised },
  placeFirst: { backgroundColor: colors.purpleMuted },
  placeText: { color: colors.text, fontSize: 10, fontWeight: '900' },
  list: { overflow: 'hidden', borderRadius: 17, borderWidth: 1, borderColor: colors.borderSoft },
  row: { minHeight: 59, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.borderSoft, backgroundColor: colors.backgroundRaised },
  meRow: { backgroundColor: colors.purpleMuted, borderColor: '#443265' },
  rank: { width: 27, color: colors.textDim, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  smallAvatar: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised, marginHorizontal: 9 },
  meAvatar: { backgroundColor: colors.purple },
  smallAvatarText: { color: colors.text, fontSize: 12, fontWeight: '900' },
  nameBlock: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { color: colors.text, fontSize: 12, fontWeight: '700' },
  you: { color: colors.purpleBright, fontSize: 7, fontWeight: '900', letterSpacing: 0.7 },
  rowXp: { color: colors.textMuted, fontSize: 10, fontWeight: '800', fontVariant: ['tabular-nums'] },
  meText: { color: colors.purpleBright },
});
