import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet } from 'react-native';

import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { component } from '@/src/theme/theme';

interface FabProps {
  onPress: () => void;
  accessibilityLabel?: string;
}

const fab = component.fab;

export function Fab({ onPress, accessibilityLabel = 'Novo lançamento' }: FabProps) {
  return (
    <FocusableTouchable
      style={styles.fab}
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="add" size={fab.iconSize} color={fab.foreground} />
    </FocusableTouchable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: fab.edgeInset,
    bottom: fab.edgeInset,
    width: fab.size,
    height: fab.size,
    borderRadius: fab.radius,
    backgroundColor: fab.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
