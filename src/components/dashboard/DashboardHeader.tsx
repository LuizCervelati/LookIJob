'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Settings, User } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import SignOutButton from '@/components/dashboard/SignOutButton'
import type { Profile } from '@/types/database'

const planLabel: Record<string, string> = {
  free: 'Free',
  plus: 'Plus',
  pro: 'Pro',
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':  'Dashboard',
  '/cv':         'Meu CV',
  '/links':      'Links',
  '/analytics':  'Analytics',
  '/settings':   'Configuracoes',
}

function PlanBadge({ plan }: { plan: string }) {
  return (
    <Link
      href="/settings"
      style={{
        background: '#16161F',
        border: '1px solid rgba(255,255,255,0.08)',
        color: plan === 'free' ? 'rgba(240,240,245,0.5)' : '#00E5A0',
        fontSize: '0.6875rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase' as const,
        padding: '0.25rem 0.625rem',
        borderRadius: 6,
        textDecoration: 'none',
      }}
    >
      {planLabel[plan] ?? plan}
    </Link>
  )
}

export default function DashboardHeader({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const pageTitle = PAGE_TITLES[pathname] ?? 'Dashboard'
  const plan = profile.plan ?? 'free'

  const initials = profile.full_name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?'

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header
      className="h-14 flex items-center justify-between px-6 shrink-0"
      style={{ background: '#0A0A0F', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
    >
      {/* Left — page title */}
      <h2
        style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: '1rem',
          letterSpacing: '-0.02em',
          color: '#F0F0F5',
        }}
      >
        {pageTitle}
      </h2>

      {/* Right — user info */}
      <div className="flex items-center gap-3">
        <PlanBadge plan={plan} />

        {/* Avatar + dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors"
            style={{ color: '#F0F0F5' }}
          >
            {/* Avatar */}
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.full_name ?? ''}
                className="rounded-full object-cover"
                style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,0.12)' }}
              />
            ) : (
              <div
                className="rounded-full flex items-center justify-center font-bold"
                style={{
                  width: 28,
                  height: 28,
                  background: 'rgba(0,229,160,0.15)',
                  color: '#00E5A0',
                  fontSize: '0.6875rem',
                  letterSpacing: '-0.01em',
                }}
              >
                {initials}
              </div>
            )}

            <span
              className="hidden sm:block text-sm font-medium"
              style={{ color: '#F0F0F5' }}
            >
              {profile.full_name ?? profile.username}
            </span>

            <ChevronDown
              style={{
                width: 14,
                height: 14,
                color: 'rgba(240,240,245,0.4)',
                transition: 'transform 0.15s',
                transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)',
              }}
            />
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div
              className="absolute right-0 top-full mt-1.5 z-50 rounded-xl py-1"
              style={{
                minWidth: 180,
                background: '#16161F',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {/* User info */}
              <div className="px-3 py-2 mb-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div
                  className="text-sm font-semibold truncate"
                  style={{ color: '#F0F0F5' }}
                >
                  {profile.full_name ?? profile.username}
                </div>
                <div className="text-xs truncate" style={{ color: 'rgba(240,240,245,0.4)' }}>
                  @{profile.username}
                </div>
              </div>

              <Link
                href="/settings"
                className="flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-[rgba(255,255,255,0.04)]"
                style={{ color: 'rgba(240,240,245,0.7)' }}
                onClick={() => setDropdownOpen(false)}
              >
                <User style={{ width: 14, height: 14, color: 'rgba(240,240,245,0.4)' }} />
                Perfil
              </Link>

              <Link
                href="/settings"
                className="flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-[rgba(255,255,255,0.04)]"
                style={{ color: 'rgba(240,240,245,0.7)' }}
                onClick={() => setDropdownOpen(false)}
              >
                <Settings style={{ width: 14, height: 14, color: 'rgba(240,240,245,0.4)' }} />
                Configuracoes
              </Link>

              <div className="mt-1 pt-1 px-3 py-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <SignOutButton />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
