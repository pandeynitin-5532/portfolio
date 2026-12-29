import { Moon, Sun } from 'lucide-react'
import { portfolioData } from '../constants'
import type { ThemeMode } from '../hooks/useTheme'

interface ThemeToggleProps {
  theme: ThemeMode
  onToggle: () => void
  className?: string
}

export default function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  const isDark = theme === 'dark'
  const label = isDark ? portfolioData.themeToggle.toLight : portfolioData.themeToggle.toDark

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <span className="theme-toggle__track" aria-hidden="true">
        <span className={`theme-toggle__thumb${isDark ? ' is-dark' : ''}`}>
          {isDark ? <Moon size={13} strokeWidth={2} /> : <Sun size={13} strokeWidth={2} />}
        </span>
      </span>
      <span className="theme-toggle__text">{isDark ? 'Dark' : 'Light'}</span>
    </button>
  )
}
