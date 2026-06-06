'use client'

import { LogOut } from 'lucide-react'
import { signOut } from '@/app/(dashboard)/actions'

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        title="Sair"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 30, height: 30, borderRadius: 8,
          background: 'transparent',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.35)',
          cursor: 'pointer',
          transition: 'color 0.15s, border-color 0.15s, background 0.15s',
        }}
        onMouseOver={(e) => {
          const el = e.currentTarget
          el.style.color = '#8b5cf6'
          el.style.borderColor = 'rgba(139,92,246,0.3)'
          el.style.background = 'rgba(139,92,246,0.07)'
        }}
        onMouseOut={(e) => {
          const el = e.currentTarget
          el.style.color = 'rgba(255,255,255,0.35)'
          el.style.borderColor = 'rgba(255,255,255,0.08)'
          el.style.background = 'transparent'
        }}
      >
        <LogOut style={{ width: 13, height: 13 }} />
      </button>
    </form>
  )
}
