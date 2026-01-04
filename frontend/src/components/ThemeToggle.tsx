import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext'

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className="
        flex items-center gap-2
        rounded-full px-3 py-2
        bg-slate-200 dark:bg-slate-700
        text-slate-800 dark:text-slate-100
        hover:bg-slate-300 dark:hover:bg-slate-600
        transition-all
      "
      title="Toggle dark mode"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      <span className="text-sm">
        {theme === 'dark' ? 'Light' : 'Dark'}
      </span>
    </button>
  )
}
