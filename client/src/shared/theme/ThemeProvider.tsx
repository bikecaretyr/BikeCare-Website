import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { applyTheme, savedTheme, THEME_KEY, type Theme } from './theme'

interface ThemeContextValue {
  theme: Theme
  toggle: () => void
  /** Pages with their own fixed look set this while they are shown */
  setForced: (theme: Theme | null) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(savedTheme)
  const [forced, setForced] = useState<Theme | null>(null)

  useLayoutEffect(() => applyTheme(forced ?? theme), [forced, theme])
  useEffect(() => localStorage.setItem(THEME_KEY, theme), [theme])

  const value = useMemo(
    () => ({ theme, toggle: () => setTheme(t => (t === 'dark' ? 'light' : 'dark')), setForced }),
    [theme]
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme needs a ThemeProvider')
  return context
}

/** The public site and the sign-in pages are always dark */
export function useForcedTheme(theme: Theme) {
  const { setForced } = useTheme()
  useLayoutEffect(() => {
    setForced(theme)
    return () => setForced(null)
  }, [theme, setForced])
}
