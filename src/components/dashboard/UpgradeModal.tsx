'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Check, X, ArrowUpRight } from 'lucide-react'
import CheckoutButton from '@/components/dashboard/CheckoutButton'
import Link from 'next/link'
import { PLAN_LIMITS } from '@/lib/plans/limits'

type Props = {
  open: boolean
  onClose: () => void
  currentPlan?: 'free' | 'plus' | 'pro'
}

type Feature = { label: string; free: boolean; plus: boolean; pro: boolean }

const FEATURES: Feature[] = [
  { label: 'CV público',                 free: true,  plus: true,  pro: true  },
  { label: 'Analytics básico (views)',   free: true,  plus: true,  pro: true  },
  { label: 'Analytics detalhado + tags', free: false, plus: true,  pro: true  },
  { label: 'Top países',                 free: false, plus: true,  pro: true  },
  { label: 'Tags internacionais',        free: false, plus: true,  pro: true  },
  { label: 'Links ilimitados',           free: false, plus: false, pro: true  },
  { label: 'IA de busca de vagas',       free: false, plus: false, pro: true  },
]

const LINK_LIMITS = {
  free: `${PLAN_LIMITS.free.totalLinks} links (total)`,
  plus: `${PLAN_LIMITS.plus.weeklyLinks} links/semana`,
  pro: 'Ilimitado',
}

function Cell({ ok }: { ok: boolean }) {
  return ok
    ? <Check className="w-4 h-4 text-green-400 mx-auto" />
    : <X className="w-4 h-4 mx-auto" style={{ color: 'rgba(255,255,255,0.12)' }} />
}

const btnStyle = (variant: 'plus' | 'pro' | 'current'): React.CSSProperties => {
  if (variant === 'plus') return {
    width: '100%', padding: '0.625rem',
    background: '#3b82f6', border: 'none', borderRadius: 8,
    fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.875rem',
    letterSpacing: '-0.02em', color: '#fff',
  }
  if (variant === 'pro') return {
    width: '100%', padding: '0.625rem',
    background: 'linear-gradient(135deg,#6d28d9,#8b5cf6)', border: 'none', borderRadius: 8,
    fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.875rem',
    letterSpacing: '-0.02em', color: '#fff',
  }
  return {
    width: '100%', padding: '0.625rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
    fontFamily: "'Syne', sans-serif", fontWeight: 500, fontSize: '0.875rem',
    letterSpacing: '-0.02em', color: 'rgba(255,255,255,0.35)',
    cursor: 'default',
  }
}

export default function UpgradeModal({ open, onClose, currentPlan = 'free' }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent style={{
        background: '#0d0e17',
        border: '1px solid rgba(255,255,255,0.08)',
        maxWidth: 680, padding: 0, overflow: 'hidden',
      }}>
        <DialogHeader style={{ padding: '1.5rem 1.5rem 0' }}>
          <DialogTitle style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '1.25rem', fontWeight: 800,
            letterSpacing: '-0.04em', color: '#fff',
          }}>
            Escolha seu plano
          </DialogTitle>
        </DialogHeader>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: '0.8125rem', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <th style={{ textAlign: 'left', padding: '1rem 1.5rem', width: '45%',
                  fontFamily: "'DM Mono', monospace", fontSize: '0.5625rem',
                  fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.25)' }}>
                  Recurso
                </th>
                <th style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                  <span style={{
                    display: 'inline-block', padding: '0.2rem 0.625rem', borderRadius: 99,
                    background: 'rgba(255,255,255,0.06)', fontSize: '0.6875rem',
                    fontFamily: "'DM Mono', monospace", fontWeight: 500, letterSpacing: '0.08em',
                    color: 'rgba(255,255,255,0.4)',
                  }}>Free</span>
                </th>
                <th style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <span style={{
                      display: 'inline-block', padding: '0.2rem 0.625rem', borderRadius: 99,
                      background: 'rgba(59,130,246,0.2)', fontSize: '0.6875rem',
                      fontFamily: "'DM Mono', monospace", fontWeight: 500, letterSpacing: '0.08em',
                      color: '#60a5fa',
                    }}>Plus</span>
                    <span style={{
                      fontFamily: "'DM Mono', monospace", fontSize: '0.5rem',
                      fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase',
                      color: '#3b82f6', background: 'rgba(59,130,246,0.1)',
                      border: '1px solid rgba(59,130,246,0.25)',
                      padding: '0.125rem 0.5rem', borderRadius: 99,
                    }}>
                      Popular
                    </span>
                  </div>
                </th>
                <th style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                  <span style={{
                    display: 'inline-block', padding: '0.2rem 0.75rem', borderRadius: 99,
                    background: 'linear-gradient(135deg,rgba(109,40,217,0.3),rgba(139,92,246,0.3))',
                    fontSize: '0.6875rem',
                    fontFamily: "'DM Mono', monospace", fontWeight: 500, letterSpacing: '0.08em',
                    color: '#8b5cf6',
                  }}>Pro</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '0.75rem 1.5rem', fontFamily: "'DM Mono', monospace", fontWeight: 300, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.01em' }}>
                  Links disponíveis
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>
                  {LINK_LIMITS.free}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#60a5fa', fontWeight: 500, background: 'rgba(59,130,246,0.05)' }}>
                  {LINK_LIMITS.plus}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#a78bfa', fontWeight: 500 }}>
                  {LINK_LIMITS.pro}
                </td>
              </tr>
              {FEATURES.map((f) => (
                <tr key={f.label} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '0.625rem 1.5rem', fontFamily: "'DM Mono', monospace", fontWeight: 300, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.01em' }}>
                    {f.label}
                  </td>
                  <td style={{ padding: '0.625rem' }}><Cell ok={f.free} /></td>
                  <td style={{ padding: '0.625rem', background: 'rgba(59,130,246,0.04)' }}><Cell ok={f.plus} /></td>
                  <td style={{ padding: '0.625rem' }}><Cell ok={f.pro} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pricing + CTAs */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.75rem', padding: '1.25rem 1.5rem',
          background: 'rgba(255,255,255,0.02)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          {/* Free */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '1.375rem', fontWeight: 400, letterSpacing: '-0.04em', color: '#fff', marginBottom: '0.125rem' }}>
              R$ 0
            </p>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.6875rem', fontWeight: 300, color: 'rgba(255,255,255,0.25)', marginBottom: '0.75rem' }}>
              para sempre
            </p>
            <button style={btnStyle('current')} disabled>
              {currentPlan === 'free' ? 'Plano atual' : 'Free'}
            </button>
          </div>

          {/* Plus */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '1.375rem', fontWeight: 400, letterSpacing: '-0.04em', color: '#fff', marginBottom: '0.125rem' }}>
              R$ 19<span style={{ fontSize: '0.8125rem', fontWeight: 300, color: 'rgba(255,255,255,0.35)' }}>/mês</span>
            </p>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.6875rem', fontWeight: 300, color: 'rgba(255,255,255,0.25)', marginBottom: '0.75rem' }}>
              cobrado mensalmente
            </p>
            {currentPlan === 'plus'
              ? <button style={btnStyle('current')} disabled>Plano atual</button>
              : currentPlan === 'pro'
                ? <button style={btnStyle('current')} disabled>Inferior</button>
                : <CheckoutButton plan="plus" style={btnStyle('plus')}>Assinar Plus</CheckoutButton>
            }
          </div>

          {/* Pro */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '1.375rem', fontWeight: 400, letterSpacing: '-0.04em', color: '#fff', marginBottom: '0.125rem' }}>
              R$ 39<span style={{ fontSize: '0.8125rem', fontWeight: 300, color: 'rgba(255,255,255,0.35)' }}>/mês</span>
            </p>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.6875rem', fontWeight: 300, color: 'rgba(255,255,255,0.25)', marginBottom: '0.75rem' }}>
              cobrado mensalmente
            </p>
            {currentPlan === 'pro'
              ? <button style={btnStyle('current')} disabled>Plano atual</button>
              : <CheckoutButton plan="pro" style={btnStyle('pro')}>Assinar Pro</CheckoutButton>
            }
          </div>
        </div>

        {/* Full pricing page link */}
        <div style={{ padding: '0.75rem 1.5rem 1.25rem', textAlign: 'center' }}>
          <Link href="/upgrade" onClick={onClose} style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            fontFamily: "'DM Mono', monospace", fontSize: '0.6875rem',
            fontWeight: 300, letterSpacing: '0.04em',
            color: 'rgba(139,92,246,0.55)', textDecoration: 'none',
          }}>
            <ArrowUpRight style={{ width: 11, height: 11 }} />
            Ver página completa de planos
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  )
}
