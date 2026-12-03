import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { component, spacing, typography } from '@/src/theme/theme';

const nav = component.bottomNav;

const tabs = [
  { name: 'index', title: 'Início', icon: 'home-outline' },
  { name: 'extrato', title: 'Extrato', icon: 'list-outline' },
  { name: 'cartoes', title: 'Cartões', icon: 'card-outline' },
  { name: 'relatorios', title: 'Relatórios', icon: 'pie-chart-outline' },
] as const;

export default function TabLayout() {
  const { width, fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const labelLines = width / tabs.length < 68 * fontScale ? 2 : 1;
  const itemHeight = Math.max(
    nav.minTouch,
    nav.indicatorHeight + Math.ceil(nav.labelStyle.lineHeight * fontScale) * labelLines + spacing.md,
  );
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: nav.activeColor,
        tabBarInactiveTintColor: nav.inactiveColor,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: [styles.bar, { height: itemHeight + bottom }],
        tabBarItemStyle: { minHeight: nav.minTouch },
        headerStyle: { backgroundColor: component.header.background },
        headerShadowVisible: false,
        headerTintColor: component.header.titleColor,
        headerTitleStyle: typography.screenTitle,
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarLabel: ({ color, focused }) => (
              <Text style={[styles.label, focused && typography.navActive, { color }]}>{title}</Text>
            ),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.indicator, focused && styles.activeIndicator]}>
                <Ionicons name={icon} size={nav.iconSize} color={typeof color === 'string' ? color : nav.inactiveColor} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: nav.background,
    borderTopColor: nav.border,
  },
  indicator: {
    height: nav.indicatorHeight,
    width: nav.indicatorWidth,
    borderRadius: nav.indicatorRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIndicator: { backgroundColor: nav.activeBg },
  label: { ...typography.navLabel, textAlign: 'center' },
});
