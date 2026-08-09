import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { Brand } from './Brand';

export function ScreenHeader({
  title,
  eyebrow,
}: {
  title?: string;
  eyebrow?: string;
}) {
  return (
    <View style={styles.container}>
      {title ? (
        <View>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.title}>{title}</Text>
        </View>
      ) : (
        <Brand />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, justifyContent: 'center' },
  eyebrow: { color: colors.purpleBright, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
});
