// iOS semantic colors: the app follows light/dark mode with no extra code.
// Android reads the same palette from resources (plugins/android-colors).
// Type is the system font (SF Pro on iOS, Roboto on Android); no custom families.
import { DynamicColorIOS, Platform, PlatformColor } from 'react-native'

const android = Platform.OS === 'android'
const system = (ios: string, resource: string) => PlatformColor(android ? `@color/rg_${resource}` : ios)

export const colors = {
  bg: system('systemBackground', 'bg'),
  fill: system('secondarySystemBackground', 'fill'),
  fillStrong: system('tertiarySystemFill', 'fill_strong'),
  label: system('label', 'label'),
  secondary: system('secondaryLabel', 'secondary'),
  tertiary: system('tertiaryLabel', 'tertiary'),
  separator: system('separator', 'separator'),
  border: system('opaqueSeparator', 'border'),
  // The one accent: primary actions.
  accent: android ? PlatformColor('@color/rg_accent') : DynamicColorIOS({ light: '#5E6AD2', dark: '#8A92EA' }),
  onAccent: '#FFFFFF',
  done: system('systemGreen', 'done'),
  danger: system('systemRed', 'danger')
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
