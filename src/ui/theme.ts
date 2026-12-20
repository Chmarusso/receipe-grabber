// iOS semantic colors: the app follows light/dark mode with no extra code.
// Type is the system font (SF Pro); no custom families.
import { DynamicColorIOS, PlatformColor } from 'react-native'

export const colors = {
  bg: PlatformColor('systemBackground'),
  fill: PlatformColor('secondarySystemBackground'),
  fillStrong: PlatformColor('tertiarySystemFill'),
  label: PlatformColor('label'),
  secondary: PlatformColor('secondaryLabel'),
  tertiary: PlatformColor('tertiaryLabel'),
  separator: PlatformColor('separator'),
  border: PlatformColor('opaqueSeparator'),
  // The one accent: primary actions.
  accent: DynamicColorIOS({ light: '#5E6AD2', dark: '#8A92EA' }),
  onAccent: '#FFFFFF',
  done: PlatformColor('systemGreen'),
  danger: PlatformColor('systemRed')
}

export const radius = { sm: 6, md: 10, lg: 14 }

export const type = {
  largeTitle: { fontSize: 30, fontWeight: '700' as const, color: colors.label },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const, color: colors.label },
  headline: { fontSize: 15, fontWeight: '600' as const, color: colors.label },
  body: { fontSize: 15, lineHeight: 21, color: colors.label },
  subhead: { fontSize: 13, lineHeight: 18, color: colors.secondary },
  section: { fontSize: 13, fontWeight: '600' as const, color: colors.secondary }
}

export const hairline = 0.5
