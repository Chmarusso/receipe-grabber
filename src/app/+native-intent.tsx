// Android shares arrive as recipegrabber://expo-sharing with the text kept by
// expo-sharing. Turn that into the same /share?text=… route iOS opens.
import { clearSharedPayloads, getSharedPayloads } from 'expo-sharing'

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (!path.includes('expo-sharing')) return path
  try {
    const text = getSharedPayloads()
      .map((payload) => payload.value)
      .join(' ')
    clearSharedPayloads()
    return text ? `/share?text=${encodeURIComponent(text)}` : '/'
  } catch {
    return '/'
  }
}
