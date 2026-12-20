import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SettingsProvider } from '../lib/settings'
import { colors } from '../ui/theme'

export default function Layout() {
  return (
    <SettingsProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg }
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="share" options={{ gestureEnabled: false }} />
        <Stack.Screen name="recipe/[id]" />
      </Stack>
    </SettingsProvider>
  )
}
