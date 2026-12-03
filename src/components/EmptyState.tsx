import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, component, radius, spacing, typography } from '@/src/theme/theme';

interface EmptyStateProps {
  icone?: React.ComponentProps<typeof Ionicons>['name'];
  titulo: string;
  subtitulo?: string;
}

export function EmptyState({
  icone = 'document-text-outline',
  titulo,
  subtitulo,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Ionicons name={icone} size={component.emptyState.iconSize} color={component.emptyState.foreground} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  iconBox: {
    width: component.emptyState.iconContainer,
    height: component.emptyState.iconContainer,
    borderRadius: radius.full,
    backgroundColor: component.emptyState.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  subtitulo: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
