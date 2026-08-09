import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { levelFromXp } from '../domain/scoring';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';
import { Brand } from './Brand';
import type { TabKey } from './BottomNav';

const ITEMS: readonly {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'home', label: 'Home', icon: 'home-outline' },
  { key: 'stats', label: 'Stats', icon: 'stats-chart-outline' },
  { key: 'play', label: 'Play', icon: 'pulse-outline' },
  { key: 'leaderboard', label: 'Leaderboard', icon: 'trophy-outline' },
  { key: 'profile', label: 'Profile', icon: 'person-outline' },
];

export function DesktopNav({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  const { profile, stats } = usePlayer();
  const level = levelFromXp(stats.totalXp);

  return (
    <View style={styles.sidebar}>
      <View style={styles.brand}><Brand /></View>
      <Text style={styles.sectionLabel}>GAME</Text>
      <View accessibilityRole="tablist" style={styles.navigation}>
        {ITEMS.map((item) => {
          const selected = item.key === active;
          const primary = item.key === 'play';
          return (
            <Pressable
              accessibilityLabel={item.label}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={item.key}
              onPress={() => onChange(item.key)}
              style={({ pressed }) => [
                styles.navItem,
                selected && styles.navItemSelected,
                primary && styles.playItem,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.icon, selected && styles.iconSelected, primary && styles.playIcon]}>
                <Ionicons
                  color={primary || selected ? colors.text : colors.textMuted}
                  name={item.icon}
                  size={19}
                />
              </View>
              <Text style={[styles.navLabel, selected && styles.navLabelSelected]}>{item.label}</Text>
              {selected ? <View style={styles.activeMark} /> : null}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.spacer} />
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{profile.username.slice(0, 1)}</Text></View>
        <View style={styles.profileCopy}>
          <Text numberOfLines={1} style={styles.username}>{profile.username}</Text>
          <Text style={styles.level}>LEVEL {level.level} · {stats.totalXp.toLocaleString()} XP</Text>
        </View>
      </View>
      <Text style={styles.legal}>Historical prediction game · No real trading</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 232,
    height: '100%',
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 19,
    backgroundColor: colors.nav,
    borderRightWidth: 1,
    borderRightColor: colors.borderSoft,
  },
  brand: { paddingHorizontal: 10, marginBottom: 39 },
  sectionLabel: { color: colors.textDim, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, paddingHorizontal: 11, marginBottom: 9 },
  navigation: { gap: 6 },
  navItem: { minHeight: 50, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', borderRadius: 13 },
  navItemSelected: { backgroundColor: colors.surfaceRaised },
  playItem: { marginVertical: 5, backgroundColor: colors.purpleMuted },
  pressed: { opacity: 0.68 },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  iconSelected: { backgroundColor: colors.purple },
  playIcon: { backgroundColor: colors.purple },
  navLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginLeft: 9 },
  navLabelSelected: { color: colors.text, fontWeight: '800' },
  activeMark: { width: 3, height: 19, borderRadius: 2, marginLeft: 'auto', backgroundColor: colors.purpleBright },
  spacer: { flex: 1 },
  profileCard: { minHeight: 59, padding: 10, flexDirection: 'row', alignItems: 'center', borderRadius: 15, backgroundColor: colors.backgroundRaised, borderWidth: 1, borderColor: colors.borderSoft },
  avatar: { width: 35, height: 35, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purple },
  avatarText: { color: colors.text, fontSize: 13, fontWeight: '900' },
  profileCopy: { flex: 1, marginLeft: 9 },
  username: { color: colors.text, fontSize: 11, fontWeight: '800' },
  level: { color: colors.textDim, fontSize: 7, fontWeight: '800', letterSpacing: 0.4, marginTop: 3 },
  legal: { color: '#42424E', fontSize: 7, textAlign: 'center', marginTop: 13 },
});
