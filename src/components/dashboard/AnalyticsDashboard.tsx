'use client'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Eye, Users, Link2, Globe, Lock, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import type { AnalyticsSummary, LinkStat, DailyView } from '@/lib/db/analytics'
import type { PlanType } from '@/types/database'
import { cn } from '@/lib/utils'

const COUNTRY_FLAGS: Record<string, string> = {
  BR: '🇧🇷', US: '🇺🇸', PT: '🇵🇹', DE: '🇩🇪', FR: '🇫🇷',
  GB: '🇬🇧', AR: '🇦🇷', MX: '🇲🇽', ES: '🇪🇸', CA: '🇨🇦',
  IT: '🇮🇹', JP: '🇯🇵', AU: '🇦🇺', NL: '🇳🇱', CH: '🇨🇭',
  Unknown: '🌍',
}
const flag = (c: string) => COUNTRY_FLAGS[c] ?? '🌍'

// ─── KPI Card ─────────────────────────────────────────────────────────────────

function KpiCard({ icon: Icon, label, value, sub }: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div
      className="rounded-xl p-5"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: 'rgba(240,240,245,0.4)' }}
        >
          {label}
        </p>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(0,229,160,0.1)' }}
        >
          <Icon className="w-4 h-4" style={{ color: '#00E5A0' }} />
        </div>
      </div>
      <div
        className="font-black text-3xl leading-none mb-1"
        style={{ color: '#00E5A0', fontFamily: 'Inter, sans-serif' }}
      >
        {value}
      </div>
      {sub && <p className="text-xs mt-1" style={{ color: 'rgba(240,240,245,0.35)' }}>{sub}</p>}
    </div>
  )
}

// ─── Range Pill Selector ──────────────────────────────────────────────────────

function RangeSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const opts = [{ v: '7d', label: '7 dias' }, { v: '30d', label: '30 dias' }, { v: '90d', label: '90 dias' }]
  return (
    <div
      className="flex items-center gap-1 p-1 rounded-full"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {opts.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
          style={{
            background: value === o.v ? '#00E5A0' : 'transparent',
            color: value === o.v ? '#0A0A0F' : 'rgba(240,240,245,0.4)',
            fontWeight: value === o.v ? 700 : 400,
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ─── Locked overlay ───────────────────────────────────────────────────────────

function LockedSection({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="pointer-events-none select-none blur-sm opacity-30">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="rounded-xl p-6 flex flex-col items-center gap-3 text-center max-w-xs"
          style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            <Lock className="w-5 h-5" style={{ color: 'rgba(240,240,245,0.3)' }} />
          </div>
          <p className="font-semibold text-sm" style={{ color: '#F0F0F5' }}>Disponivel no Plus ou Pro</p>
          <a
            href="/settings"
            className="px-4 py-2 text-sm font-bold rounded-lg transition-colors hover:bg-[#00CC8E]"
            style={{ background: '#00E5A0', color: '#0A0A0F' }}
          >
            Ver planos
          </a>
        </div>
      </div>
    </div>
  )
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-xl px-4 py-3"
      style={{ background: '#16161F', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <p className="text-xs mb-1" style={{ color: 'rgba(240,240,245,0.4)' }}>{label}</p>
      <p className="font-black text-lg" style={{ color: '#00E5A0', fontFamily: 'Inter, sans-serif' }}>
        {payload[0].value} <span className="font-normal text-sm" style={{ color: 'rgba(240,240,245,0.4)' }}>views</span>
      </p>
    </div>
  )
}

// ─── Chart ────────────────────────────────────────────────────────────────────

function ViewsChart({ data }: { data: DailyView[] }) {
  const fmt = (d: string) =>
    new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(new Date(d + 'T12:00:00'))

  return (
    <div
      className="rounded-xl p-6"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4" style={{ color: '#00E5A0' }} />
          <h2 className="font-bold text-base" style={{ color: '#F0F0F5' }}>Visualizacoes — 14 dias</h2>
        </div>
        <span className="text-xs" style={{ color: 'rgba(240,240,245,0.35)' }}>ultimas 2 semanas</span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00E5A0" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#00E5A0" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={fmt}
            tick={{ fontSize: 10, fill: 'rgba(240,240,245,0.3)', fontFamily: 'inherit' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'rgba(240,240,245,0.3)', fontFamily: 'inherit' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#00E5A0', strokeWidth: 1, strokeDasharray: '4 4', strokeOpacity: 0.4 }} />
          <Area
            type="monotone"
            dataKey="views"
            stroke="#00E5A0"
            strokeWidth={2}
            fill="url(#greenGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#00E5A0', stroke: '#0A0A0F', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Link Stats Table ─────────────────────────────────────────────────────────

function LinkStatsTable({ stats }: { stats: LinkStat[] }) {
  const fmt = (d: string) =>
    new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(d))

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <h2 className="font-bold text-base" style={{ color: '#F0F0F5' }}>Desempenho por link</h2>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {['Link', 'Views', 'Status', 'Criado em'].map((h, i) => (
              <th
                key={h}
                className={cn('px-6 py-3 text-xs font-bold uppercase tracking-widest', i === 0 ? 'text-left' : 'text-center')}
                style={{ color: 'rgba(240,240,245,0.35)' }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stats.map((s, i) => (
            <tr
              key={s.id}
              style={{ background: i % 2 === 0 ? '#111118' : '#16161F' }}
            >
              <td className="px-6 py-3 font-semibold" style={{ color: '#F0F0F5' }}>
                {s.tag || <span className="italic" style={{ color: 'rgba(240,240,245,0.3)' }}>sem label</span>}
              </td>
              <td className="px-6 py-3 text-center font-black text-base" style={{ color: '#00E5A0', fontFamily: 'Inter, sans-serif' }}>{s.view_count}</td>
              <td className="px-6 py-3 text-center">
                <span
                  className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={s.is_active
                    ? { background: 'rgba(0,229,160,0.1)', color: '#00E5A0', border: '1px solid rgba(0,229,160,0.2)' }
                    : { background: 'rgba(255,255,255,0.04)', color: 'rgba(240,240,245,0.3)', border: '1px solid rgba(255,255,255,0.06)' }
                  }
                >
                  {s.is_active ? 'Ativo' : 'Pausado'}
                </span>
              </td>
              <td className="px-6 py-3 text-center text-xs" style={{ color: 'rgba(240,240,245,0.35)' }}>{fmt(s.created_at)}</td>
            </tr>
          ))}
          {!stats.length && (
            <tr>
              <td colSpan={4} className="px-6 py-10 text-center text-sm" style={{ color: 'rgba(240,240,245,0.3)' }}>Nenhum link ainda.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

// ─── Top Countries ────────────────────────────────────────────────────────────

function TopCountries({ countries }: { countries: { country: string; views: number }[] }) {
  const total = countries.reduce((s, c) => s + c.views, 0) || 1
  return (
    <div
      className="rounded-xl p-6"
      style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <h2 className="font-bold text-base mb-5" style={{ color: '#F0F0F5' }}>Top paises</h2>
      <ul className="space-y-4">
        {countries.slice(0, 8).map((c) => {
          const pct = (c.views / total) * 100
          return (
            <li key={c.country} className="flex items-center gap-3">
              <span className="text-base w-6 flex-shrink-0">{flag(c.country)}</span>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-semibold" style={{ color: '#F0F0F5' }}>{c.country}</span>
                  <span className="text-xs" style={{ color: 'rgba(240,240,245,0.35)' }}>{c.views}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#00E5A0' }} />
                </div>
              </div>
            </li>
          )
        })}
        {!countries.length && (
          <p className="text-sm" style={{ color: 'rgba(240,240,245,0.3)' }}>Nenhum dado ainda.</p>
        )}
      </ul>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function AnalyticsDashboard({
  summary,
  linkStats,
  dailyViews,
  plan,
}: {
  summary: AnalyticsSummary
  linkStats: LinkStat[]
  dailyViews: DailyView[]
  plan: PlanType
}) {
  const isPlusOrPro = plan === 'plus' || plan === 'pro'
  const topLink    = summary.topLinks[0]
  const topCountry = summary.topCountries[0]
  const [range, setRange] = useState('30d')

  const fakeLinkStats: LinkStat[] = [
    { id: '1', tag: 'Google — Eng. Sr.', code: 'abc123', is_active: true, view_count: 42, created_at: new Date().toISOString() },
    { id: '2', tag: 'Nubank — SRE', code: 'def456', is_active: true, view_count: 28, created_at: new Date().toISOString() },
    { id: '3', tag: 'Mercado Livre', code: 'ghi789', is_active: false, view_count: 15, created_at: new Date().toISOString() },
  ]
  const fakeCountries = [
    { country: 'BR', views: 60 },
    { country: 'US', views: 20 },
    { country: 'PT', views: 10 },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00E5A0' }}>Relatorio</p>
          <h1 className="font-black text-3xl" style={{ color: '#F0F0F5', fontFamily: 'Inter, sans-serif' }}>Analytics</h1>
        </div>
        <RangeSelector value={range} onChange={setRange} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard icon={Eye}   label="Visualizacoes"    value={summary.totalViews}  sub="ultimos 30 dias" />
        <KpiCard icon={Users} label="Visitantes unicos" value={summary.uniqueViews} sub="por IP" />
        <KpiCard
          icon={Link2}
          label="Link top"
          value={topLink?.tag || '—'}
          sub={topLink ? `${topLink.views} views` : undefined}
        />
        <KpiCard
          icon={Globe}
          label="Pais top"
          value={topCountry ? `${flag(topCountry.country)} ${topCountry.country}` : '—'}
          sub={topCountry ? `${topCountry.views} views` : undefined}
        />
      </div>

      {/* Chart */}
      <ViewsChart data={dailyViews} />

      {/* Link stats */}
      {isPlusOrPro ? (
        <LinkStatsTable stats={linkStats} />
      ) : (
        <LockedSection>
          <LinkStatsTable stats={fakeLinkStats} />
        </LockedSection>
      )}

      {/* Top countries */}
      {isPlusOrPro ? (
        <TopCountries countries={summary.topCountries} />
      ) : (
        <LockedSection>
          <TopCountries countries={fakeCountries} />
        </LockedSection>
      )}
    </div>
  )
}
