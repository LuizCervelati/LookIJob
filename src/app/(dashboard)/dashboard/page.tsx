import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/db/profiles'
import { getLinksByUserId } from '@/lib/db/cv-links'
import { getAnalyticsSummary } from '@/lib/db/analytics'
import { getCurriculoByUserId } from '@/lib/db/curriculos'
import {
  FileText, Link2, BarChart2, Eye, ArrowRight, ExternalLink,
  TrendingUp, MousePointerClick, Zap,
} from 'lucide-react'
import PlanBadge from '@/components/dashboard/PlanBadge'
import { Suspense } from 'react'
import UpgradeSuccessToast from '@/components/dashboard/UpgradeSuccessToast'
import { getPlanUsageLabel } from '@/lib/plans/limits'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: links }, { data: curriculo }] = await Promise.all([
    getProfileById(user.id),
    getLinksByUserId(user.id),
    getCurriculoByUserId(user.id),
  ])
  if (!profile) redirect('/login')

  const { data: summary } = await getAnalyticsSummary(user.id, 7)

  const totalViews  = summary?.totalViews  ?? 0
  const uniqueViews = summary?.uniqueViews ?? 0
  const activeLinks = (links ?? []).filter((l) => l.is_active).length
  const allLinks    = links ?? []
  const topLink     = [...allLinks].sort((a, b) => b.view_count - a.view_count)[0]
  const firstName   = profile.full_name?.split(' ')[0] ?? profile.username
  const cvPublicUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/cv/${profile.username}`
  const hasCv       = !!curriculo

  const { used, max, label: usageLabel } = getPlanUsageLabel(
    profile.plan,
    allLinks.length,
    profile.links_created_this_week,
  )
  const usagePct = (used != null && max != null) ? Math.min((used / max) * 100, 100) : 100

  const clicksToday = summary?.clicksToday ?? 0

  return (
    <>
      <Suspense><UpgradeSuccessToast /></Suspense>

      <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

        {/* ── Page header ─────────────────────────────────────── */}
        <div className="flex items-end justify-between flex-wrap gap-3 pt-1">
          <div>
            <p style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginBottom: '0.25rem', fontFamily: 'Inter, sans-serif' }}>
              Bem-vindo de volta
            </p>
            <h1
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                fontSize: 'clamp(1.75rem, 4vw, 2.25rem)',
                letterSpacing: '-0.04em',
                color: '#F0F0F5',
                lineHeight: 1.1,
              }}
            >
              Ola, {firstName}!
            </h1>
          </div>

          {hasCv && (
            <a
              href={cvPublicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-bold rounded-lg px-4 py-2 transition-colors"
              style={{
                color: '#0A0A0F',
                background: '#00E5A0',
                textDecoration: 'none',
              }}
            >
              <ExternalLink style={{ width: 14, height: 14 }} />
              Ver CV publico
            </a>
          )}
        </div>

        {/* ── Stats cards ─────────────────────────────────────── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem',
          }}
          className="dashboard-stats-grid"
        >
          {/* Visualizacoes */}
          <div
            className="rounded-xl p-5 flex flex-col gap-3"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(240,240,245,0.4)',
                }}
              >
                Visualizacoes
              </span>
              <div
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(0,229,160,0.1)' }}
              >
                <Eye style={{ width: 15, height: 15, color: '#00E5A0' }} />
              </div>
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '2rem',
                  letterSpacing: '-0.04em',
                  color: '#00E5A0',
                  lineHeight: 1,
                }}
              >
                {totalViews.toLocaleString('pt-BR')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginTop: '0.25rem' }}>
                ultimos 7 dias
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp style={{ width: 12, height: 12, color: '#00E5A0' }} />
              <span style={{ fontSize: '0.75rem', color: '#00E5A0', fontWeight: 600 }}>
                {totalViews > 0 ? Math.round((uniqueViews / totalViews) * 100) : 0}% unicos
              </span>
            </div>
          </div>

          {/* Links ativos */}
          <div
            className="rounded-xl p-5 flex flex-col gap-3"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(240,240,245,0.4)',
                }}
              >
                Links Ativos
              </span>
              <div
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(0,229,160,0.1)' }}
              >
                <Link2 style={{ width: 15, height: 15, color: '#00E5A0' }} />
              </div>
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '2rem',
                  letterSpacing: '-0.04em',
                  color: '#00E5A0',
                  lineHeight: 1,
                }}
              >
                {activeLinks}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginTop: '0.25rem' }}>
                de {allLinks.length} criados
              </div>
            </div>
            {topLink && (
              <div
                className="text-xs font-medium truncate"
                style={{ color: 'rgba(240,240,245,0.5)' }}
              >
                Top: {topLink.tag || topLink.code} &mdash; {topLink.view_count} views
              </div>
            )}
          </div>

          {/* Cliques hoje */}
          <div
            className="rounded-xl p-5 flex flex-col gap-3"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center justify-between">
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(240,240,245,0.4)',
                }}
              >
                Cliques Hoje
              </span>
              <div
                className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: 'rgba(0,229,160,0.1)' }}
              >
                <MousePointerClick style={{ width: 15, height: 15, color: '#00E5A0' }} />
              </div>
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '2rem',
                  letterSpacing: '-0.04em',
                  color: '#00E5A0',
                  lineHeight: 1,
                }}
              >
                {clicksToday.toLocaleString('pt-BR')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginTop: '0.25rem' }}>
                hoje
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <BarChart2 style={{ width: 12, height: 12, color: '#00E5A0' }} />
              <span style={{ fontSize: '0.75rem', color: '#00E5A0', fontWeight: 600 }}>
                {uniqueViews} unicos
              </span>
            </div>
          </div>
        </div>

        {/* ── Uso de links ─────────────────────────────────────── */}
        <div
          className="rounded-xl p-5"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(240,240,245,0.4)',
                }}
              >
                Uso de Links
              </span>
              <PlanBadge plan={profile.plan} />
            </div>
            <span
              style={{
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: usagePct >= 90 ? '#ef4444' : '#F0F0F5',
              }}
            >
              {usageLabel}
            </span>
          </div>

          {max != null ? (
            <>
              <div
                className="rounded-full overflow-hidden"
                style={{ height: 6, background: 'rgba(255,255,255,0.06)' }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${usagePct}%`,
                    borderRadius: 9999,
                    background: usagePct >= 90
                      ? 'linear-gradient(90deg, #ef4444, #f87171)'
                      : usagePct >= 60
                        ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                        : 'linear-gradient(90deg, #00E5A0, #00CC8E)',
                    transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
                  }}
                />
              </div>
              {profile.plan === 'free' && (
                <div className="mt-3">
                  <Link
                    href="/upgrade"
                    className="inline-flex items-center gap-1.5 text-xs font-bold rounded-lg px-3 py-1.5 transition-colors"
                    style={{ background: '#00E5A0', color: '#0A0A0F' }}
                  >
                    <Zap style={{ width: 11, height: 11 }} />
                    Upgrade para Plus — 100 links/semana
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div
              style={{ fontSize: '0.875rem', fontWeight: 600, color: '#00E5A0' }}
            >
              Links ilimitados
            </div>
          )}
        </div>

        {/* ── Acoes rapidas ────────────────────────────────────── */}
        <div>
          <h3
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '0.875rem',
              color: 'rgba(240,240,245,0.5)',
              marginBottom: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            Acoes rapidas
          </h3>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}
            className="dashboard-actions-grid"
          >
            {/* Criar Link — primary */}
            <Link
              href="/links"
              className="rounded-xl p-4 flex items-center justify-between transition-colors hover:bg-[#00CC8E]"
              style={{
                background: '#00E5A0',
                textDecoration: 'none',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 36, height: 36, background: 'rgba(10,10,15,0.15)', flexShrink: 0 }}
                >
                  <Link2 style={{ width: 16, height: 16, color: '#0A0A0F' }} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.9375rem',
                      color: '#0A0A0F',
                    }}
                  >
                    Criar Link
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(10,10,15,0.6)', marginTop: '0.125rem' }}>
                    Novo link rastreavel
                  </div>
                </div>
              </div>
              <ArrowRight style={{ width: 15, height: 15, color: 'rgba(10,10,15,0.6)', flexShrink: 0 }} />
            </Link>

            {/* Editar CV */}
            <Link
              href="/cv"
              className="rounded-xl p-4 flex items-center justify-between transition-colors hover:border-[#00E5A0]"
              style={{
                background: '#111118',
                border: '1px solid rgba(255,255,255,0.08)',
                textDecoration: 'none',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 36, height: 36, background: 'rgba(0,229,160,0.1)', flexShrink: 0 }}
                >
                  <FileText style={{ width: 16, height: 16, color: '#00E5A0' }} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.9375rem',
                      color: '#F0F0F5',
                    }}
                  >
                    {hasCv ? 'Editar CV' : 'Criar CV'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginTop: '0.125rem' }}>
                    {hasCv ? 'Atualizar informacoes' : 'Monte seu curriculo'}
                  </div>
                </div>
              </div>
              <ArrowRight style={{ width: 15, height: 15, color: 'rgba(240,240,245,0.2)', flexShrink: 0 }} />
            </Link>

            {/* Analytics */}
            <Link
              href="/analytics"
              className="rounded-xl p-4 flex items-center justify-between transition-colors hover:border-[#00E5A0]"
              style={{
                background: '#111118',
                border: '1px solid rgba(255,255,255,0.08)',
                textDecoration: 'none',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 36, height: 36, background: 'rgba(0,229,160,0.1)', flexShrink: 0 }}
                >
                  <BarChart2 style={{ width: 16, height: 16, color: '#00E5A0' }} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.9375rem',
                      color: '#F0F0F5',
                    }}
                  >
                    Analytics
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(240,240,245,0.4)', marginTop: '0.125rem' }}>
                    Ver relatorio completo
                  </div>
                </div>
              </div>
              <ArrowRight style={{ width: 15, height: 15, color: 'rgba(240,240,245,0.2)', flexShrink: 0 }} />
            </Link>
          </div>
        </div>

        {/* ── Links recentes ───────────────────────────────────── */}
        {allLinks.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  color: 'rgba(240,240,245,0.5)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                Links Rapidos
              </h3>
              <Link
                href="/links"
                className="text-xs font-semibold transition-colors"
                style={{ color: '#00E5A0', textDecoration: 'none' }}
              >
                Ver todos →
              </Link>
            </div>

            <div
              className="rounded-xl overflow-hidden"
              style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              {allLinks.slice(0, 5).map((link, i) => (
                <div
                  key={link.id}
                  className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[#16161F]"
                  style={{
                    borderBottom: i < Math.min(allLinks.length, 5) - 1
                      ? '1px solid rgba(255,255,255,0.06)'
                      : 'none',
                  }}
                >
                  {/* Status dot */}
                  <div
                    className="rounded-full flex-shrink-0"
                    style={{
                      width: 8,
                      height: 8,
                      background: link.is_active ? '#00E5A0' : 'rgba(255,255,255,0.15)',
                    }}
                  />

                  <div className="flex-1 min-w-0">
                    <div
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: '0.9375rem',
                        color: '#F0F0F5',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {link.tag || link.code}
                    </div>
                    <div
                      className="text-xs truncate mt-0.5"
                      style={{ color: 'rgba(240,240,245,0.35)' }}
                    >
                      /cv/{profile.username}?ref={link.code}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontSize: '1rem',
                        color: '#00E5A0',
                      }}
                    >
                      {link.view_count}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: 'rgba(240,240,245,0.35)' }}
                    >
                      views
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Empty state ──────────────────────────────────────── */}
        {allLinks.length === 0 && (
          <div
            className="rounded-xl flex flex-col items-center justify-center text-center"
            style={{ padding: '4rem 2rem', background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div
              className="flex items-center justify-center rounded-xl mb-4"
              style={{ width: 52, height: 52, background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.2)' }}
            >
              <Link2 style={{ width: 22, height: 22, color: '#00E5A0' }} />
            </div>
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                fontSize: '1.25rem',
                letterSpacing: '-0.03em',
                color: '#F0F0F5',
                marginBottom: '0.5rem',
              }}
            >
              Nenhum link ainda
            </h3>
            <p
              className="text-sm max-w-xs mx-auto mb-6"
              style={{ color: 'rgba(240,240,245,0.4)', lineHeight: 1.6 }}
            >
              Crie seu primeiro link rastreavel e monitore quem abre seu CV.
            </p>
            <Link
              href="/links"
              className="inline-flex items-center gap-2 text-sm font-bold rounded-lg px-5 py-2.5 transition-colors"
              style={{ background: '#00E5A0', color: '#0A0A0F', textDecoration: 'none' }}
            >
              Criar link agora
              <ArrowRight style={{ width: 14, height: 14 }} />
            </Link>
          </div>
        )}

      </div>

      <style>{`
        @media (max-width: 640px) {
          .dashboard-stats-grid { grid-template-columns: 1fr !important; }
          .dashboard-actions-grid { grid-template-columns: 1fr !important; }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .dashboard-stats-grid { grid-template-columns: 1fr 1fr !important; }
          .dashboard-actions-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </>
  )
}
