import type { TextStyle } from 'react-native';

import tokens from '../../MyFin-Brand/design-system/tokens.resolved.json';

const { color, spacing: space } = tokens;
export const { component, stroke, icon } = tokens;
export const { chart: chartColors, categoryFallback } = color;

export const colors = {
  primary: color.action.primary,
  primaryLight: color.surface.selected,
  success: color.status.income,
  successLight: color.status.incomeBg,
  danger: color.status.expense,
  dangerLight: color.status.expenseBg,
  warning: color.status.pending,
  background: color.surface.canvas,
  surface: color.surface.card,
  surfaceMuted: color.surface.muted,
  text: color.text.primary,
  heading: color.text.heading,
  textSecondary: color.text.secondary,
  textMuted: color.text.secondary,
  border: color.border.decorative,
  control: color.border.control,
  white: color.text.inverse,
} as const;

export const spacing = {
  xs: space[4],
  sm: space[8],
  md: space[12],
  lg: space[16],
  xl: space[20],
  xxl: space[24],
} as const;

export const radius = {
  sm: tokens.radius.small,
  md: tokens.radius.field,
  lg: tokens.radius.card,
  xl: tokens.radius.largeCard,
  full: tokens.radius.pill,
} as const;

export const interFamilies = {
  400: 'Inter-Regular',
  500: 'Inter-Medium',
  600: 'Inter-SemiBold',
  700: 'Inter-Bold',
} as const;

function textStyle({ fontSize, fontWeight, lineHeight, fontVariant }: typeof tokens.typography.styles.transactionValue): TextStyle {
  return {
    fontFamily: interFamilies[fontWeight as keyof typeof interFamilies],
    fontSize,
    lineHeight,
    fontVariant: fontVariant as TextStyle['fontVariant'],
  };
}

const roles = tokens.typography.styles;
export const typography = {
  screenTitle: textStyle(roles.screenTitle),
  title: textStyle(roles.sectionTitle),
  subtitle: textStyle(roles.transactionTitle),
  hero: textStyle(roles.balance),
  invoice: textStyle(roles.invoice),
  cardValue: textStyle(roles.cardValue),
  currencyHero: textStyle(roles.currencyHero),
  currencyCompact: textStyle(roles.currencyCompact),
  body: textStyle(roles.body),
  bodyMedium: textStyle(roles.bodyMedium),
  label: textStyle(roles.label),
  secondary: textStyle(roles.secondary),
  bodyBold: textStyle(roles.transactionTitle),
  transactionValue: textStyle(roles.transactionValue),
  caption: textStyle(roles.metadata),
  captionBold: textStyle(roles.tag),
  button: textStyle(roles.button),
  navLabel: textStyle(roles.navLabel),
  navActive: textStyle(roles.navActive),
};

export const cardSurface = {
  backgroundColor: component.card.background,
  borderColor: component.card.border,
  borderWidth: component.card.borderWidth,
  borderRadius: component.card.radius,
};

export const iconTarget = {
  minWidth: icon.touchMin,
  minHeight: icon.touchMin,
  alignItems: 'center',
  justifyContent: 'center',
} as const;

export const fabClearance = component.fab.size + component.fab.edgeInset + spacing.lg;

export const PALETA_CORES = [
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#DC2626',
  '#EA580C',
  '#16A34A',
  '#0D9488',
  '#334155',
] as const;
