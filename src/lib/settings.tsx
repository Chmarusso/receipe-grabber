import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { config } from './config'
import { loadSettings, saveSettings, type Settings } from './storage'

type Value = Settings & { ready: boolean; setMock: (mock: boolean) => void }

const SettingsContext = createContext<Value>({ mock: config.mockByDefault, ready: false, setMock: () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>({ mock: config.mockByDefault })
  const [ready, setReady] = useState(false)
  useEffect(() => {
    loadSettings({ mock: config.mockByDefault }).then((loaded) => {
      setSettings(loaded)
      setReady(true)
    })
  }, [])
  const setMock = useCallback((mock: boolean) => {
    setSettings((current) => {
      const next = { ...current, mock }
      saveSettings(next)
      return next
    })
  }, [])
  return <SettingsContext.Provider value={{ ...settings, ready, setMock }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
