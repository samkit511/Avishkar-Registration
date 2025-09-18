import { useTheme } from "./ThemeProvider"
import { useEffect, useState } from "react"

export function ModeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    setMounted(true)
    
    const updateTheme = () => {
      if (theme === 'system') {
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        setCurrentTheme(systemDark ? 'dark' : 'light')
      } else {
        setCurrentTheme(theme as 'light' | 'dark')
      }
    }
    
    updateTheme()
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (theme === 'system') {
        updateTheme()
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  // Don't render until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="h-5 w-5 rounded bg-white/15 flex items-center justify-center">
        <span className="text-[10px]">⚪</span>
      </div>
    )
  }

  const handleToggle = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    setCurrentTheme(newTheme)
  }

  return (
    <button
      onClick={handleToggle}
      aria-label="Toggle color mode"
      className="h-5 w-5 rounded bg-white/15 hover:bg-white/25 text-white text-[10px] leading-none flex items-center justify-center transition-all duration-300"
      title={currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span role="img" aria-hidden="true">
        {currentTheme === 'dark' ? '☀️' : '🌙'}
      </span>
    </button>
  )
}
