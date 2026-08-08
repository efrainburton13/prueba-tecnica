export const colors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F8FA',
  border: '#E4E7EB',
  text: '#16181C',
  textMuted: '#616770',
  brand: '#0B63E5',
  brandPressed: '#0950BC',
  like: '#E0245E',
  online: '#17A45E',
  danger: '#C62828',
  dangerBg: '#FDECEC',
  onBrand: '#FFFFFF',
  pending: '#C77700',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8 },
  title: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  label: { fontSize: 13, fontWeight: '600' },
  caption: { fontSize: 12, fontWeight: '400' },
} as const;

export const layout = {
  minTouchTarget: 44,
  hairline: 1,
} as const;

export const theme = { colors, spacing, radii, typography, layout } as const;

export type Theme = typeof theme;
