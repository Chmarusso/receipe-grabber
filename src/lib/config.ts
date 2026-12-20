// Keys are bundled into the app at build time from .env (EXPO_PUBLIC_*).
// Anything here can be extracted from the app binary: the treg token is a
// scoped agent (viewer, 100 calls/day) so a leak can be rotated cheaply.
export const config = {
  tregUrl: 'https://treg.to',
  tregToken: process.env.EXPO_PUBLIC_TREG_TOKEN ?? '',
  openRouterKey: process.env.EXPO_PUBLIC_OPENROUTER_API_KEY ?? '',
  model: process.env.EXPO_PUBLIC_OPENROUTER_MODEL || 'deepseek/deepseek-v4.1-flash',
  // Start in mock mode (no network, no spend) when EXPO_PUBLIC_MOCK=1.
  mockByDefault: process.env.EXPO_PUBLIC_MOCK === '1'
}
