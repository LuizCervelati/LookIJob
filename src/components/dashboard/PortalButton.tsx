'use client'

import { useState } from 'react'
import { toast } from 'sonner'

type Props = {
  children: React.ReactNode
  style?: React.CSSProperties
  className?: string
}

export default function PortalButton({ children, style, className }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await res.json()
      if (!res.ok || !data.url) {
        toast.error(data.error ?? 'Erro ao abrir portal.')
        return
      }
      window.location.href = data.url
    } catch {
      toast.error('Falha de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      style={{ cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, ...style }}
      className={className}
    >
      {loading ? 'Abrindo...' : children}
    </button>
  )
}
