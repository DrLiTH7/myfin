import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cardSurface, colors, component, icon, spacing, typography } from '@/src/theme/theme';

interface MiniCardProps {
  titulo: string;
  valor: string;
  subtitulo?: string;
  icone: React.ComponentProps<typeof Ionicons>['name'];
  corDestaque: string;
  fullWidth?: boolean;
}

export function MiniCard({ titulo, valor, subtitulo, icone, corDestaque, fullWidth }: MiniCardProps) {
  return (
    <View style={[styles.card, !fullWidth && styles.flexCard]}>
      <View style={styles.header}>
        <Text style={styles.titulo}>
          {titulo}
        </Text>
        <Ionicons name={icone} size={icon.small} color={corDestaque} />
      </View>
      <Text style={styles.valor}>
        {valor}
      </Text>
      {subtitulo ? (
        <Text style={styles.subtitulo}>
          {subtitulo}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flexCard: { flex: 1 },
  card: {
    ...cardSurface,
    padding: component.summaryCard.padding,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  titulo: {
    ...typography.label,
    color: colors.textMuted,
    flex: 1,
    marginRight: spacing.xs,
  },
  valor: {
    ...typography.cardValue,
    color: component.summaryCard.valueColor,
  },
  subtitulo: {
    ...typography.secondary,
    color: colors.textMuted,
    marginTop: 2,
  },
});
