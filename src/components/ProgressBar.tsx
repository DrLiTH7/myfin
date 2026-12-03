import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, component, radius } from '@/src/theme/theme';

interface ProgressBarProps {
  progresso: number;
  cor?: string;
}

export function ProgressBar({ progresso, cor = colors.primary }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progresso));

  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: cor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: component.creditCard.progressHeight,
    borderRadius: radius.full,
    backgroundColor: component.creditCard.progressTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});
