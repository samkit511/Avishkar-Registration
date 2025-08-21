import { useTheme } from "./ThemeProvider"

export function ModeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      {theme === 'light' ? 'Dark' : 'Light'} Mode
    </button>
  )
}
