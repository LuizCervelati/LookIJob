'use client'

import { useState } from 'react'
import { toast } from 'sonner'

type Props = {
  plan: 'plus' | 'pro'
  children: React.ReactNode
  style?: React.CSSProperties
  className?: string
  disabled?: boolean
}

export default function CheckoutButton({ plan, children, style, className, disabled }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (loading || disabled) return
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (!res.ok || !data.url) {
        toast.error(data.error ?? 'Erro ao iniciar checkout.')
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
      disabled={loading || disabled}
      style={{ cursor: loading || disabled ? 'not-allowed' : 'pointer', opacity: loading || disabled ? 0.6 : 1, ...style }}
      className={className}
    >
      {loading ? 'Aguarde...' : children}
    </button>
  )
}
