'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, Link2, BarChart2, Settings, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import type { PlanType } from '@/types/database'

const navItems = [
  { href: '/dashboard', label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/cv',        label: 'Meu CV',         icon: FileText },
  { href: '/links',     label: 'Links',           icon: Link2 },
  { href: '/analytics', label: 'Analytics',       icon: BarChart2 },
  { href: '/settings',  label: 'Configuracoes',   icon: Settings },
]

const PLAN_LABEL: Record<PlanType, string> = { free: 'Free', plus: 'Plus', pro: 'Pro' }
const LS_KEY = 'lookijob-sidebar-collapsed'

function MobileNav() {
  const pathname = usePathname()
  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center h-16 px-2"
      style={{ background: '#111118', borderTop: '1px solid rgba(255,255,255,0.08)' }}
    >
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-1 px-3 py-1"
            style={{ color: active ? '#00E5A0' : 'rgba(240,240,245,0.4)' }}
          >
            <Icon style={{ width: 18, height: 18 }} />
            <span style={{ fontSize: '0.625rem', fontWeight: active ? 600 : 400, letterSpacing: '0.02em' }}>
              {label}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default function DashboardSidebar({ plan = 'free' }: { plan?: PlanType }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY)
    if (stored !== null) setCollapsed(stored === 'true')
    setMounted(true)
  }, [])

  function toggle() {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem(LS_KEY, String(next))
      return next
    })
  }

  const width = !mounted ? 240 : collapsed ? 64 : 240

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col shrink-0 overflow-hidden relative"
        style={{
          width,
          transition: 'width 250ms cubic-bezier(0.4,0,0.2,1)',
          minHeight: '100vh',
          background: '#111118',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center"
          style={{
            padding: collapsed ? '1.25rem 0' : '1.25rem 1.25rem',
            justifyContent: collapsed ? 'center' : 'space-between',
            height: 56,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {!collapsed && (
            <div className="flex items-center gap-2">
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '1.0625rem',
                  letterSpacing: '-0.04em',
                  color: '#F0F0F5',
                  whiteSpace: 'nowrap',
                }}
              >
                Looki<span style={{ color: '#00E5A0' }}>Job</span><span style={{ color: '#00E5A0' }}>.</span>
              </span>
            </div>
          )}

          {collapsed && (
            <span
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                fontSize: '1rem',
                color: '#00E5A0',
              }}
            >
              L
            </span>
          )}

          {!collapsed && (
            <button
              onClick={toggle}
              aria-label="Recolher menu"
              className="flex items-center justify-center rounded-md transition-colors"
              style={{ width: 24, height: 24, color: 'rgba(240,240,245,0.4)' }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          {collapsed && (
            <button
              onClick={toggle}
              aria-label="Expandir menu"
              className="absolute -right-3 top-[calc(56px/2-12px)] flex items-center justify-center rounded-full z-10 transition-colors"
              style={{
                width: 24,
                height: 24,
                background: '#111118',
                border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(240,240,245,0.4)',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M4 2l5 4-5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 p-3 flex-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  'flex items-center rounded-lg text-sm transition-colors relative',
                  collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
                )}
                style={{
                  color: active ? '#00E5A0' : 'rgba(240,240,245,0.5)',
                  background: active ? '#16161F' : 'transparent',
                  borderLeft: active && !collapsed ? '2px solid #00E5A0' : collapsed ? undefined : '2px solid transparent',
                  fontWeight: active ? 600 : 400,
                }}
              >
                <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Plan card */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          {!collapsed ? (
            <div
              className="rounded-xl p-3"
              style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  style={{
                    fontSize: '0.625rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(240,240,245,0.4)',
                  }}
                >
                  Plano atual
                </span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: '#16161F',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: plan === 'free' ? 'rgba(240,240,245,0.5)' : '#00E5A0',
                    fontSize: '0.6875rem',
                  }}
                >
                  {PLAN_LABEL[plan]}
                </span>
              </div>

              {plan === 'free' ? (
                <Link
                  href="/upgrade"
                  className="flex items-center gap-1.5 mt-2 w-full justify-center rounded-lg text-xs font-bold py-2 transition-colors"
                  style={{ background: '#00E5A0', color: '#0A0A0F' }}
                >
                  <Zap style={{ width: 12, height: 12 }} />
                  Fazer Upgrade
                </Link>
              ) : (
                <Link
                  href="/settings"
                  className="block mt-1.5 text-center text-xs transition-colors"
                  style={{ color: '#00E5A0' }}
                >
                  Gerenciar plano →
                </Link>
              )}
            </div>
          ) : (
            <div className="flex justify-center py-1">
              <div
                title={`Plano ${PLAN_LABEL[plan]}`}
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: plan === 'free' ? 'rgba(255,255,255,0.2)' : '#00E5A0' }}
              />
            </div>
          )}
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <MobileNav />
    </>
  )
}
