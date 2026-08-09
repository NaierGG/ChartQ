import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme';

export type TabKey = 'home' | 'stats' | 'play' | 'leaderboard' | 'profile';

const TABS: readonly { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'stats', label: 'Stats', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'play', label: 'Play', icon: 'pulse-outline', activeIcon: 'pulse' },
  { key: 'leaderboard', label: 'Leaders', icon: 'trophy-outline', activeIcon: 'trophy' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export function BottomNav({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {TABS.map((tab) => {
        const selected = active === tab.key;
        const primary = tab.key === 'play';
        return (
          <Pressable
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={5}
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={({ pressed }) => [styles.item, primary && styles.playItem, pressed && styles.pressed]}
          >
            <View style={[styles.iconWrap, primary && styles.playIcon, primary && selected && styles.playIconSelected]}>
              <Ionicons
                color={primary ? colors.text : selected ? colors.purpleBright : colors.textDim}
                name={selected ? tab.activeIcon : tab.icon}
                size={primary ? 23 : 20}
              />
            </View>
            <Text style={[styles.label, selected && styles.labelSelected, primary && styles.playLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 68, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7, borderTopWidth: 1, borderTopColor: colors.borderSoft, backgroundColor: colors.nav },
  item: { flex: 1, minHeight: 55, alignItems: 'center', justifyContent: 'center' },
  playItem: { transform: [{ translateY: -6 }] },
  pressed: { opacity: 0.64 },
  iconWrap: { width: 36, height: 29, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  playIcon: { width: 47, height: 47, borderRadius: 16, backgroundColor: colors.purple, borderWidth: 3, borderColor: colors.nav },
  playIconSelected: { backgroundColor: colors.purpleBright },
  label: { color: colors.textDim, fontSize: 8, fontWeight: '700', marginTop: 2 },
  labelSelected: { color: colors.purpleBright },
  playLabel: { color: colors.textMuted, marginTop: 4, fontWeight: '800' },
});
