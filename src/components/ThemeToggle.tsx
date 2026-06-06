'use client'

import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'

interface ThemeToggleProps {
  /** Visual style variant */
  variant?: 'ghost' | 'solid'
  /** Size of the icon in px */
  iconSize?: number
  className?: string
  style?: React.CSSProperties
}

export function ThemeToggle({
  variant = 'ghost',
  iconSize = 14,
  className,
  style,
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 34,
    height: 34,
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    flexShrink: 0,
    border: '1px solid var(--border-strong, rgba(255,255,255,0.13))',
    background: 'var(--bg-panel, rgba(255,255,255,0.03))',
    color: 'var(--text-faint, rgba(255,255,255,0.42))',
    ...style,
  }

  const solidStyle: React.CSSProperties = {
    ...baseStyle,
    background: 'rgba(139,92,246,0.1)',
    border: '1px solid rgba(139,92,246,0.25)',
    color: '#8b5cf6',
  }

  return (
    <>
      <button
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
        title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        style={variant === 'solid' ? solidStyle : baseStyle}
        className={`lj-theme-toggle${className ? ` ${className}` : ''}`}
      >
        {theme === 'dark'
          ? <Sun style={{ width: iconSize, height: iconSize }} />
          : <Moon style={{ width: iconSize, height: iconSize }} />
        }
      </button>
      <style>{`
        .lj-theme-toggle:hover {
          background: rgba(139,92,246,0.12) !important;
          border-color: rgba(139,92,246,0.3) !important;
          color: #8b5cf6 !important;
        }
        .lj-theme-toggle:active {
          transform: scale(0.93);
        }
      `}</style>
    </>
  )
}
