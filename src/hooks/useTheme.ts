import { useCallback, useState } from 'react'
import { applyTheme, loadTheme, saveTheme, type Theme } from '../lib/theme'
import { syncNativeChrome } from '../lib/native'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => loadTheme())

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next)
    saveTheme(next)
    setThemeState(next)
    void syncNativeChrome(next)
  }, [])

  return { theme, setTheme, isDark: theme === 'dark' }
}
