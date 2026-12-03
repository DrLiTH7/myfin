import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { component, spacing, typography } from '@/src/theme/theme';

const segment = component.segmentedControl;
const nextItemPreview = spacing.xxl + spacing.sm;

function scrollItemMinWidth(viewportWidth: number, count: number, fontScale: number) {
  const readableWidth = 100 * Math.max(1, fontScale);
  const fullWidth = count * readableWidth + (count - 1) * segment.gap + 2 * segment.padding;
  if (count < 2 || !viewportWidth || viewportWidth >= fullWidth) return readableWidth;

  const available = viewportWidth - segment.padding - nextItemPreview;
  const visible = Math.max(1, Math.min(count - 1, Math.floor(available / (readableWidth + segment.gap))));
  return Math.max(readableWidth, available / visible - segment.gap);
}

export interface SegmentOption<T extends string> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  scrollable?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  scrollable = false,
}: SegmentedControlProps<T>) {
  const { fontScale } = useWindowDimensions();
  const [viewportWidth, setViewportWidth] = useState(0);
  const vertical = !scrollable && options.length > 2 && fontScale >= 1.6;
  const scrollWidth = scrollable ? scrollItemMinWidth(viewportWidth, options.length, fontScale) : 0;
  const items = options.map((opt) => {
    const ativo = opt.value === value;
    return (
      <FocusableTouchable
        key={opt.value}
        style={[
          styles.item,
          scrollable && [styles.scrollItem, { minWidth: scrollWidth }],
          vertical && styles.verticalItem,
          ativo && styles.itemAtivo,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: ativo }}
        onPress={() => onChange(opt.value)}
        activeOpacity={0.7}
      >
        <Text style={[styles.label, ativo && styles.labelAtivo]}>{opt.label}</Text>
      </FocusableTouchable>
    );
  });

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        nestedScrollEnabled
        onLayout={({ nativeEvent }) => setViewportWidth(nativeEvent.layout.width)}
        style={[styles.track, styles.scrollTrack]}
        contentContainerStyle={styles.scrollContent}
      >
        {items}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.track, styles.row, vertical && styles.vertical]}>
      {items}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: segment.background,
    borderRadius: segment.radius,
  },
  row: {
    flexDirection: 'row',
    padding: segment.padding,
    gap: segment.gap,
  },
  scrollTrack: { flexGrow: 0 },
  scrollContent: { flexGrow: 1, padding: segment.padding, gap: segment.gap },
  vertical: { flexDirection: 'column' },
  verticalItem: { flex: 0 },
  item: {
    flex: 1,
    minWidth: segment.minHeight,
    minHeight: segment.minHeight,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: segment.segmentRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemAtivo: {
    backgroundColor: segment.activeBg,
    borderColor: segment.activeBorder,
  },
  scrollItem: {
    flexBasis: 'auto',
    flexGrow: 1,
    flexShrink: 0,
    paddingHorizontal: spacing.md,
    borderColor: segment.activeBorder,
  },
  label: {
    ...typography.label,
    color: segment.inactiveText,
    textAlign: 'center',
  },
  labelAtivo: {
    fontFamily: typography.button.fontFamily,
    color: segment.activeText,
  },
});
