import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DIFFICULTIES, GAME_CONFIG } from '../config/gameConfig';
import type { Difficulty } from '../domain/types';
import { colors } from '../theme';

export function DifficultySelector({
  value,
  onChange,
  disabled = false,
  compact = false,
}: {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={[styles.container, compact && styles.compactContainer]}>
      {DIFFICULTIES.map((difficulty) => {
        const selected = difficulty === value;
        const item = GAME_CONFIG.difficulty[difficulty];
        return (
          <Pressable
            accessibilityLabel={`${item.label}, ${item.horizonDays} trading days, ${item.baseXp} XP`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
            disabled={disabled}
            key={difficulty}
            onPress={() => onChange(difficulty)}
            style={({ pressed }) => [
              styles.item,
              compact && styles.compactItem,
              selected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{item.label}</Text>
            {!compact && <Text style={[styles.meta, selected && styles.selectedMeta]}>{item.shortLabel}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  compactContainer: { backgroundColor: colors.backgroundRaised },
  item: { flex: 1, minHeight: 45, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  compactItem: { minHeight: 38 },
  selected: { backgroundColor: colors.purpleMuted, borderWidth: 1, borderColor: '#4D3979' },
  pressed: { opacity: 0.75 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  selectedLabel: { color: colors.purpleBright },
  meta: { color: colors.textDim, fontSize: 9, fontWeight: '700', marginTop: 2 },
  selectedMeta: { color: '#8B79B7' },
});
