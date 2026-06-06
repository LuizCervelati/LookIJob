import type { PlanType } from '@/types/database'

const styles: Record<PlanType, React.CSSProperties> = {
  free: {
    background: 'var(--bg-panel, rgba(255,255,255,0.04))',
    border: '1px solid var(--border-strong, rgba(255,255,255,0.13))',
    color: 'var(--text-faint, rgba(255,255,255,0.42))',
  },
  plus: {
    background: 'rgba(139,92,246,0.1)',
    border: '1px solid rgba(139,92,246,0.25)',
    color: '#8b5cf6',
  },
  pro: {
    background: 'rgba(139,92,246,0.15)',
    border: '1px solid rgba(139,92,246,0.35)',
    color: '#a78bfa',
  },
}

const labels: Record<PlanType, string> = {
  free: 'Free',
  plus: 'Plus',
  pro:  'Pro',
}

export default function PlanBadge({ plan }: { plan: PlanType }) {
  return (
    <span
      style={{
        ...styles[plan],
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.3125rem 0.75rem',
        borderRadius: 6,
        fontFamily: "'DM Sans', system-ui, sans-serif",
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      {labels[plan]}
    </span>
  )
}
