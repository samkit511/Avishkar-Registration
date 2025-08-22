import { useTheme } from "./ThemeProvider"

export function ModeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      aria-label="Toggle color mode"
      className="h-5 w-5 rounded bg-white/15 hover:bg-white/25 text-white text-[10px] leading-none flex items-center justify-center"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      <span role="img" aria-hidden>
        {theme === 'light' ? '🌙' : '☀️'}
      </span>
    </button>
  )
}
