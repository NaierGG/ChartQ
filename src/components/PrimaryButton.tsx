import React from 'react';
import type { PressableProps } from 'react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme';

interface PrimaryButtonProps extends PressableProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'purple' | 'green' | 'red' | 'surface';
  loading?: boolean;
}

export function PrimaryButton({
  label,
  icon,
  variant = 'purple',
  loading = false,
  disabled,
  style,
  ...props
}: PrimaryButtonProps) {
  const palette = {
    purple: { background: colors.purple, foreground: colors.text },
    green: { background: colors.green, foreground: '#071710' },
    red: { background: colors.red, foreground: '#1E080B' },
    surface: { background: colors.surfaceRaised, foreground: colors.text },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.background },
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={palette.foreground} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons color={palette.foreground} name={icon} size={20} /> : null}
          <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  disabled: { opacity: 0.42 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
});
