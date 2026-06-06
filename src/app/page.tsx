import Link from 'next/link'
import { Check, X, Link2, BarChart2, Zap, Eye, Shield, Globe } from 'lucide-react'
import { FeatureTabs } from '@/components/landing/FeatureTabs'

// ─── Data ────────────────────────────────────────────────────────────────────

type PlanCol = {
  name: string
  desc: string
  price: string
  period: string
  featured?: boolean
  comingSoon?: boolean
  cta: string
  features: string[]
}

const PLANS: PlanCol[] = [
  {
    name: 'Free',
    desc: 'Tudo que você precisa para se destacar na busca.',
    price: 'R$ 0',
    period: '/ para sempre',
    cta: 'Começar grátis',
    features: [
      'CV público & link rastreável',
      'Download & exportação em PDF',
      'Analytics básico (views)',
      'Tracking por tag de link',
      'Propriedade total dos dados',
      'Cores de destaque personalizadas',
    ],
  },
  {
    name: 'Plus',
    desc: 'Ferramentas com dados para tornar seu currículo imbatível.',
    price: 'R$ 19',
    period: '/ mês',
    featured: true,
    cta: 'Assinar Plus',
    features: [
      'Tudo do Free',
      'Sugestões inteligentes de palavras-chave',
      'Detecção automática de idioma',
      'Exportação em PDF multilíngue',
      'Pixel de rastreamento em PDF',
      'Dashboard de analytics avançado',
    ],
  },
  {
    name: 'Pro',
    desc: 'Kit completo para os candidatos mais ambiciosos.',
    price: 'R$ 39',
    period: '/ mês',
    comingSoon: true,
    cta: 'Entrar na lista',
    features: [
      'Tudo do Plus',
      'Sincronização com LinkedIn',
      'IA avançada para PDF',
      'Detecção de tom de linguagem',
      'Candidatura agêntica em plataformas',
    ],
  },
]

type FeatureRow = { label: string; free: boolean | string; plus: boolean | string; pro: boolean | string }

const PLAN_ROWS: FeatureRow[] = [
  { label: 'Links',               free: '10 total',   plus: '100/semana',  pro: 'Ilimitado' },
  { label: 'CV público',          free: true,         plus: true,          pro: true },
  { label: 'Analytics básico',    free: true,         plus: true,          pro: true },
  { label: 'Analytics detalhado', free: false,        plus: true,          pro: true },
  { label: 'Top países',          free: false,        plus: true,          pro: true },
  { label: 'Tags internacionais', free: false,        plus: true,          pro: true },
  { label: 'IA de busca de vagas',free: false,        plus: false,         pro: true },
]

const STATS = [
  { value: '12k+', label: 'CVs criados' },
  { value: '98%',  label: 'Taxa de entrega' },
  { value: '3.2x', label: 'Mais entrevistas' },
  { value: '24/7', label: 'Tracking ativo' },
]

const COMPANIES = ['Nubank', 'iFood', 'Mercado Livre', 'Itaú', 'TOTVS', 'Locaweb']

// ─── Sub-components ───────────────────────────────────────────────────────────

function PlanCell({ val, featured }: { val: boolean | string; featured?: boolean }) {
  if (typeof val === 'string') {
    return (
      <span style={{
        color: featured ? '#00E5A0' : '#8B8B9E',
        fontSize: '0.8125rem',
        fontWeight: 700,
        letterSpacing: '-0.01em',
      }}>
        {val}
      </span>
    )
  }
  return val
    ? <Check style={{ width: 15, height: 15, color: featured ? '#00E5A0' : '#8B8B9E', margin: '0 auto', display: 'block', strokeWidth: 2.5 }} />
    : <X style={{ width: 13, height: 13, color: '#2A2A35', margin: '0 auto', display: 'block', strokeWidth: 2 }} />
}

function TerminalBlock() {
  return (
    <div style={{
      background: '#0D0D14',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12,
      overflow: 'hidden',
      fontFamily: '"SF Mono", "Fira Code", "Cascadia Code", monospace',
    }}>
      {/* Terminal titlebar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.875rem 1.25rem',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', gap: '0.375rem' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F57' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28C840' }} />
        </div>
        <span style={{ color: '#55555F', fontSize: '0.75rem', marginLeft: '0.5rem' }}>
          lookijob — analytics live
        </span>
        <div style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
        }}>
          <div className="lj-pulse-dot" style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#00E5A0',
          }} />
          <span style={{ color: '#00E5A0', fontSize: '0.6875rem', fontWeight: 600 }}>LIVE</span>
        </div>
      </div>

      {/* Terminal body */}
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {/* Prompt line */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ color: '#00E5A0', fontSize: '0.8125rem' }}>$</span>
          <span style={{ color: '#8B8B9E', fontSize: '0.8125rem' }}>watch cv.track --tag nubank-backend</span>
        </div>

        {/* Event rows */}
        {[
          { time: '14:23:01', city: 'São Paulo',      device: 'iPhone 15',   tag: 'nubank-backend',    active: true },
          { time: '13:47:22', city: 'Rio de Janeiro', device: 'Chrome/Mac',  tag: 'ifood-senior',      active: false },
          { time: '11:02:54', city: 'Curitiba',       device: 'Android',     tag: 'mercado-livre-23',  active: false },
        ].map((e, i) => (
          <div key={i} style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            padding: '0.625rem 0.875rem',
            background: e.active ? 'rgba(0,229,160,0.05)' : 'rgba(255,255,255,0.02)',
            borderRadius: 6,
            border: `1px solid ${e.active ? 'rgba(0,229,160,0.15)' : 'rgba(255,255,255,0.04)'}`,
          }}>
            <span style={{ color: '#55555F', fontSize: '0.6875rem', whiteSpace: 'nowrap' }}>{e.time}</span>
            <span style={{ color: e.active ? '#00E5A0' : '#F0F0F5', fontSize: '0.8125rem', fontWeight: 600, flex: 1 }}>
              {e.city}
            </span>
            <span style={{ color: '#55555F', fontSize: '0.75rem' }}>{e.device}</span>
            <span style={{
              fontSize: '0.6875rem',
              fontWeight: 600,
              color: '#8B8B9E',
              background: 'rgba(255,255,255,0.04)',
              padding: '0.125rem 0.5rem',
              borderRadius: 4,
              whiteSpace: 'nowrap',
            }}>
              /{e.tag}
            </span>
          </div>
        ))}

        {/* Stats row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.5rem',
          marginTop: '0.5rem',
        }}>
          {[
            { k: 'views hoje', v: '12' },
            { k: 'únicos', v: '8' },
            { k: 'vs ontem', v: '+4' },
          ].map((s) => (
            <div key={s.k} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: 6,
              padding: '0.625rem 0.75rem',
              textAlign: 'center',
            }}>
              <div style={{ color: '#00E5A0', fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                {s.v}
              </div>
              <div style={{ color: '#55555F', fontSize: '0.625rem', marginTop: '0.125rem' }}>{s.k}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      <style>{`
        :root {
          --bg:           #0A0A0F;
          --bg-1:         #111118;
          --bg-2:         #16161F;
          --border:       rgba(255,255,255,0.07);
          --border-hover: rgba(255,255,255,0.15);
          --accent:       #00E5A0;
          --accent-dim:   rgba(0,229,160,0.12);
          --text:         #F0F0F5;
          --text-2:       #8B8B9E;
          --text-3:       #55555F;
          --font: var(--font-plus-jakarta, "Plus Jakarta Sans", system-ui, sans-serif);
        }

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: var(--font);
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }

        a { text-decoration: none; }

        /* Noise grain overlay */
        body::before {
          content: '';
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 9999;
          opacity: 0.025;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-size: 200px 200px;
        }

        @keyframes lj-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(0,229,160,0.5); }
          60%       { opacity: 0.7; box-shadow: 0 0 0 5px rgba(0,229,160,0); }
        }
        .lj-pulse-dot { animation: lj-pulse 2s ease-in-out infinite; }

        @keyframes lj-fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .lj-fade-1 { animation: lj-fade-up 0.5s ease both; }
        .lj-fade-2 { animation: lj-fade-up 0.5s 0.1s ease both; }
        .lj-fade-3 { animation: lj-fade-up 0.5s 0.2s ease both; }
        .lj-fade-4 { animation: lj-fade-up 0.5s 0.3s ease both; }
        .lj-fade-5 { animation: lj-fade-up 0.5s 0.4s ease both; }

        /* Nav */
        .lj-nav-link {
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--text-2);
          text-decoration: none;
          transition: color 0.15s;
          padding: 0.375rem 0.625rem;
          border-radius: 4px;
        }
        .lj-nav-link:hover { color: var(--text); }

        /* Buttons */
        .lj-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: var(--accent);
          color: #0A0A0F;
          font-size: 0.9375rem;
          font-weight: 700;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: filter 0.15s, box-shadow 0.15s;
          letter-spacing: -0.01em;
          text-decoration: none;
          white-space: nowrap;
        }
        .lj-btn-primary:hover {
          filter: brightness(1.1);
          box-shadow: 0 0 24px rgba(0,229,160,0.25);
        }

        .lj-btn-ghost {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: transparent;
          color: var(--text);
          font-size: 0.9375rem;
          font-weight: 600;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          border: 1px solid rgba(255,255,255,0.15);
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
          letter-spacing: -0.01em;
          text-decoration: none;
          white-space: nowrap;
        }
        .lj-btn-ghost:hover {
          border-color: rgba(255,255,255,0.3);
          background: rgba(255,255,255,0.04);
        }

        .lj-btn-sm {
          font-size: 0.8125rem;
          padding: 0.5rem 1rem;
        }

        /* Cards */
        .lj-card {
          background: var(--bg-2);
          border: 1px solid var(--border);
          border-radius: 12px;
          transition: border-color 0.2s;
        }
        .lj-card:hover { border-color: var(--border-hover); }

        /* Plan cards */
        .lj-plan-card {
          background: var(--bg-2);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          transition: border-color 0.2s;
        }
        .lj-plan-card:hover { border-color: var(--border-hover); }
        .lj-plan-card.lj-featured {
          border: 1px solid var(--accent);
          box-shadow: 0 0 40px rgba(0,229,160,0.08);
        }

        /* Responsive */
        @media (max-width: 960px) {
          .lj-hero-grid     { grid-template-columns: 1fr !important; }
          .lj-terminal-wrap { display: none !important; }
          .lj-smarter-grid  { grid-template-columns: 1fr !important; }
          .lj-plans-grid    { grid-template-columns: 1fr !important; }
          .lj-steps-grid    { grid-template-columns: 1fr !important; }
          .lj-feat-tabs-grid { grid-template-columns: 1fr !important; }
          .lj-stats-grid    { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>

      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

        {/* ── Nav ──────────────────────────────────────────────────────── */}
        <nav style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(10,10,15,0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2rem',
            maxWidth: 1200,
            margin: '0 auto',
            height: 56,
          }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{
                fontWeight: 900,
                fontSize: '1.125rem',
                letterSpacing: '-0.04em',
                color: '#F0F0F5',
              }}>
                LookiJob<span style={{ color: '#00E5A0' }}>.</span>
              </span>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.125rem' }}>
              <Link href="#features" className="lj-nav-link">Recursos</Link>
              <Link href="#pricing" className="lj-nav-link">Preços</Link>
              <Link href="/login" className="lj-nav-link">Entrar</Link>
              <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.08)', margin: '0 0.75rem' }} />
              <Link href="/register" className="lj-btn-primary lj-btn-sm">
                Começar grátis
              </Link>
            </div>
          </div>
        </nav>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section style={{ background: 'var(--bg)', padding: '7rem 2rem 8rem' }}>
          <div
            className="lj-hero-grid"
            style={{
              maxWidth: 1200,
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '5rem',
              alignItems: 'center',
            }}
          >
            {/* Left copy */}
            <div>
              <div className="lj-fade-1" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'var(--accent-dim)',
                border: '1px solid rgba(0,229,160,0.2)',
                color: '#00E5A0',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.375rem 0.875rem',
                borderRadius: 4,
                marginBottom: '1.75rem',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}>
                <div className="lj-pulse-dot" style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: '#00E5A0',
                }} />
                Analytics em tempo real
              </div>

              <h1 className="lj-fade-2" style={{
                fontSize: 'clamp(3.25rem, 7vw, 5.5rem)',
                fontWeight: 900,
                color: '#F0F0F5',
                lineHeight: 1.0,
                letterSpacing: '-0.04em',
                marginBottom: '1.5rem',
              }}>
                Seu currículo.<br />
                <span style={{ color: '#00E5A0' }}>Rastreável.</span><br />
                <span style={{ color: '#F0F0F5' }}>Poderoso.</span>
              </h1>

              <p className="lj-fade-3" style={{
                fontSize: '1.125rem',
                color: 'var(--text-2)',
                lineHeight: 1.7,
                marginBottom: '2.5rem',
                maxWidth: 440,
              }}>
                Crie links únicos por vaga. Saiba quem abriu seu CV, quando
                e de onde — em tempo real.
              </p>

              <div className="lj-fade-4" style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
                <Link href="/register" className="lj-btn-primary">
                  Começar grátis
                </Link>
                <Link href="#features" className="lj-btn-ghost">
                  Ver recursos
                </Link>
              </div>

              <div className="lj-fade-5" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                flexWrap: 'wrap',
              }}>
                {['Grátis para sempre', 'Sem cartão de crédito', 'Cancele quando quiser'].map((txt, i) => (
                  <span key={i} style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-3)',
                  }}>
                    {txt}{i < 2 ? <span style={{ margin: '0 0.375rem', color: 'var(--text-3)' }}>·</span> : null}
                  </span>
                ))}
              </div>
            </div>

            {/* Right terminal */}
            <div className="lj-terminal-wrap lj-fade-4">
              <TerminalBlock />
            </div>
          </div>
        </section>

        {/* ── Social proof ─────────────────────────────────────────────── */}
        <section style={{
          background: 'var(--bg-1)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          padding: '1.75rem 2rem',
        }}>
          <div style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
            flexWrap: 'wrap',
          }}>
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-3)',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}>
              Profissionais de
            </span>
            <div style={{ width: 1, height: 16, background: 'var(--border)', flexShrink: 0 }} />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2rem',
              flexWrap: 'wrap',
            }}>
              {COMPANIES.map((company) => (
                <span key={company} style={{
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  color: 'var(--text-3)',
                  letterSpacing: '-0.02em',
                }}>
                  {company}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ── Stats ────────────────────────────────────────────────────── */}
        <section style={{ background: 'var(--bg-1)', borderBottom: '1px solid var(--border)' }}>
          <div
            className="lj-stats-grid"
            style={{
              maxWidth: 1200,
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
            }}
          >
            {STATS.map((s, i) => (
              <div key={s.value} style={{
                padding: '3rem 2rem',
                textAlign: 'center',
                borderRight: i < STATS.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{
                  fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                  fontWeight: 900,
                  color: '#00E5A0',
                  letterSpacing: '-0.04em',
                  lineHeight: 1,
                  marginBottom: '0.5rem',
                }}>
                  {s.value}
                </div>
                <div style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-2)',
                  fontWeight: 500,
                }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Features tabs ────────────────────────────────────────────── */}
        <section id="features" style={{ padding: '8rem 2rem', background: 'var(--bg)' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ marginBottom: '4rem', maxWidth: 560 }}>
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#00E5A0',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}>
                Funcionalidades
              </div>
              <h2 style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 900,
                color: '#F0F0F5',
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
                marginBottom: '1rem',
              }}>
                Tudo que você precisa para se destacar.
              </h2>
              <p style={{
                fontSize: '1.0625rem',
                color: 'var(--text-2)',
                lineHeight: 1.7,
              }}>
                Do link rastreável ao analytics completo — em um só lugar.
              </p>
            </div>

            <FeatureTabs />
          </div>
        </section>

        {/* ── Work Smarter — 3 columns ─────────────────────────────────── */}
        <section style={{ padding: '8rem 2rem', background: 'var(--bg-1)' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#00E5A0',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}>
                Diferenciais
              </div>
              <h2 style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 900,
                color: '#F0F0F5',
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
              }}>
                Trabalhe mais inteligente.
              </h2>
            </div>

            <div
              className="lj-smarter-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1px',
                background: 'var(--border)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {[
                {
                  num: '01',
                  title: 'CV Rastreável',
                  desc: 'Um link único por empresa. Saiba exatamente qual recrutador abriu, quando e por qual canal chegou ao seu perfil.',
                },
                {
                  num: '02',
                  title: 'Analytics Completo',
                  desc: 'Painel em tempo real com views, visitantes únicos, país de acesso e dispositivo. Dados que mudam como você se candidata.',
                },
                {
                  num: '03',
                  title: 'Sempre Atualizado',
                  desc: 'Edite seu currículo uma única vez. Todos os links compartilhados refletem as mudanças imediatamente — sem PDF desatualizado.',
                },
              ].map((item) => (
                <div key={item.num} style={{
                  background: 'var(--bg-2)',
                  padding: '2.5rem',
                }}>
                  <div style={{
                    fontSize: '0.6875rem',
                    fontWeight: 900,
                    color: '#00E5A0',
                    letterSpacing: '0.06em',
                    marginBottom: '1.25rem',
                  }}>
                    {item.num}
                  </div>
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#F0F0F5',
                    letterSpacing: '-0.03em',
                    marginBottom: '0.75rem',
                    lineHeight: 1.2,
                  }}>
                    {item.title}
                  </h3>
                  <p style={{
                    fontSize: '0.9375rem',
                    color: 'var(--text-2)',
                    lineHeight: 1.7,
                  }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────────────── */}
        <section style={{ padding: '8rem 2rem', background: 'var(--bg)' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#00E5A0',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}>
                Como funciona
              </div>
              <h2 style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 900,
                color: '#F0F0F5',
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
              }}>
                Simples de usar. Poderoso nos dados.
              </h2>
            </div>

            <div
              className="lj-steps-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '3rem',
              }}
            >
              {[
                {
                  num: '01',
                  title: 'Crie seu CV',
                  desc: 'Monte seu currículo profissional com seções dinâmicas. Personalize cores, experiências e habilidades.',
                },
                {
                  num: '02',
                  title: 'Gere links únicos',
                  desc: 'Crie um link diferente para cada candidatura. Adicione tags para identificar cada empresa ou vaga.',
                },
                {
                  num: '03',
                  title: 'Acompanhe em tempo real',
                  desc: 'Veja quem abriu seu CV, de onde e quando. Receba notificações instantâneas no seu painel.',
                },
              ].map((step) => (
                <div key={step.num} style={{ position: 'relative' }}>
                  <div style={{
                    fontSize: '3.5rem',
                    fontWeight: 900,
                    letterSpacing: '-0.06em',
                    color: 'rgba(0,229,160,0.1)',
                    lineHeight: 1,
                    marginBottom: '1.25rem',
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {step.num}
                  </div>
                  <div style={{
                    width: 24,
                    height: 2,
                    background: '#00E5A0',
                    marginBottom: '1.25rem',
                    borderRadius: 1,
                  }} />
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#F0F0F5',
                    letterSpacing: '-0.03em',
                    marginBottom: '0.75rem',
                  }}>
                    {step.title}
                  </h3>
                  <p style={{
                    fontSize: '0.9375rem',
                    color: 'var(--text-2)',
                    lineHeight: 1.7,
                  }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing ──────────────────────────────────────────────────── */}
        <section id="pricing" style={{ padding: '8rem 2rem', background: 'var(--bg-1)' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#00E5A0',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}>
                Planos
              </div>
              <h2 style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 900,
                color: '#F0F0F5',
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
                marginBottom: '1rem',
              }}>
                Planos simples, resultados reais.
              </h2>
              <p style={{
                fontSize: '1.0625rem',
                color: 'var(--text-2)',
                maxWidth: 400,
                margin: '0 auto',
                lineHeight: 1.7,
              }}>
                Comece grátis. Escale quando o recrutador começar a abrir seus links.
              </p>
            </div>

            <div
              className="lj-plans-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1.25rem',
                alignItems: 'start',
                marginBottom: '3rem',
              }}
            >
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`lj-plan-card${plan.featured ? ' lj-featured' : ''}`}
                  style={plan.featured ? { transform: 'translateY(-6px)' } : {}}
                >
                  {plan.featured && (
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      background: 'var(--accent-dim)',
                      border: '1px solid rgba(0,229,160,0.25)',
                      color: '#00E5A0',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      padding: '0.3125rem 0.75rem',
                      borderRadius: 4,
                      marginBottom: '1.25rem',
                    }}>
                      <Zap style={{ width: 10, height: 10 }} />
                      Mais popular
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{
                      fontSize: '1.375rem',
                      fontWeight: 900,
                      color: '#F0F0F5',
                      letterSpacing: '-0.04em',
                    }}>
                      {plan.name}
                    </h3>
                    {plan.comingSoon && (
                      <span style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        background: 'rgba(255,255,255,0.05)',
                        color: 'var(--text-3)',
                        padding: '0.25rem 0.625rem',
                        borderRadius: 4,
                        border: '1px solid var(--border)',
                      }}>
                        Em breve
                      </span>
                    )}
                  </div>

                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-2)',
                    lineHeight: 1.6,
                    marginBottom: '1.5rem',
                    minHeight: 44,
                  }}>
                    {plan.desc}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.375rem', marginBottom: '1.75rem' }}>
                    <span style={{
                      fontSize: '2.75rem',
                      fontWeight: 900,
                      color: plan.featured ? '#00E5A0' : '#F0F0F5',
                      letterSpacing: '-0.05em',
                      lineHeight: 1,
                    }}>
                      {plan.price}
                    </span>
                    <span style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-3)',
                    }}>
                      {plan.period}
                    </span>
                  </div>

                  <div style={{ height: 1, background: 'var(--border)', marginBottom: '1.5rem' }} />

                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', flex: 1 }}>
                    {plan.features.map((feat) => (
                      <li key={feat} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.625rem',
                        fontSize: '0.875rem',
                        color: plan.comingSoon ? 'var(--text-3)' : 'var(--text-2)',
                      }}>
                        <Check size={14} style={{
                          flexShrink: 0,
                          marginTop: '0.15rem',
                          color: plan.comingSoon ? 'var(--text-3)' : '#00E5A0',
                          strokeWidth: 2.5,
                        }} />
                        {feat}
                      </li>
                    ))}
                  </ul>

                  <div style={{ marginTop: 'auto' }}>
                    {plan.featured ? (
                      <Link href="/register" className="lj-btn-primary" style={{ width: '100%', display: 'flex', textAlign: 'center', padding: '0.75rem' }}>
                        {plan.cta}
                      </Link>
                    ) : (
                      <Link href="/register" className="lj-btn-ghost" style={{ width: '100%', display: 'flex', textAlign: 'center', padding: '0.75rem' }}>
                        {plan.cta}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Comparison table */}
            <div style={{
              background: 'var(--bg-2)',
              borderRadius: 12,
              border: '1px solid var(--border)',
              overflow: 'hidden',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{
                      padding: '1rem 1.5rem',
                      textAlign: 'left',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      color: 'var(--text-3)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                    }}>
                      Recurso
                    </th>
                    {['Free', 'Plus', 'Pro'].map((p) => (
                      <th key={p} style={{
                        padding: '1rem 1.5rem',
                        textAlign: 'center',
                        fontSize: '0.875rem',
                        fontWeight: 800,
                        color: p === 'Plus' ? '#00E5A0' : 'var(--text-2)',
                        width: '15%',
                        letterSpacing: '-0.02em',
                      }}>
                        {p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PLAN_ROWS.map((row, i) => (
                    <tr key={row.label} style={{
                      borderBottom: i < PLAN_ROWS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    }}>
                      <td style={{
                        padding: '0.875rem 1.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-2)',
                      }}>
                        {row.label}
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.875rem' }}>
                        <PlanCell val={row.free} />
                      </td>
                      <td style={{
                        textAlign: 'center',
                        padding: '0.875rem',
                        background: 'rgba(0,229,160,0.03)',
                      }}>
                        <PlanCell val={row.plus} featured />
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.875rem' }}>
                        <PlanCell val={row.pro} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── CTA Band ─────────────────────────────────────────────────── */}
        <section style={{
          background: '#00E5A0',
          padding: '8rem 2rem',
        }}>
          <div style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{
              fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
              fontWeight: 900,
              color: '#0A0A0F',
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              marginBottom: '1.25rem',
            }}>
              Pare de mandar currículo no escuro.
            </h2>
            <p style={{
              fontSize: '1.125rem',
              color: 'rgba(10,10,15,0.65)',
              lineHeight: 1.7,
              marginBottom: '2.5rem',
              maxWidth: 440,
              margin: '0 auto 2.5rem',
            }}>
              Comece a rastrear seus candidatos gratuitamente — sem cartão de crédito.
            </p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/register" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: '#0A0A0F',
                color: '#F0F0F5',
                fontSize: '1rem',
                fontWeight: 700,
                padding: '0.875rem 2rem',
                borderRadius: 6,
                textDecoration: 'none',
                letterSpacing: '-0.01em',
                transition: 'opacity 0.15s',
              }}>
                Criar conta grátis
              </Link>
              <Link href="/login" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(10,10,15,0.12)',
                color: '#0A0A0F',
                fontSize: '1rem',
                fontWeight: 600,
                padding: '0.875rem 2rem',
                borderRadius: 6,
                textDecoration: 'none',
                letterSpacing: '-0.01em',
              }}>
                Já tenho conta
              </Link>
            </div>

            <p style={{
              fontSize: '0.8125rem',
              color: 'rgba(10,10,15,0.45)',
              marginTop: '1.25rem',
            }}>
              Grátis para sempre · Sem cartão de crédito
            </p>
          </div>
        </section>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <footer style={{
          background: 'var(--bg)',
          borderTop: '1px solid var(--border)',
          padding: '3rem 2rem',
        }}>
          <div style={{
            maxWidth: 1200,
            margin: '0 auto',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '2rem',
              marginBottom: '2.5rem',
              paddingBottom: '2.5rem',
              borderBottom: '1px solid var(--border)',
            }}>
              <Link href="/" style={{ textDecoration: 'none' }}>
                <span style={{
                  fontWeight: 900,
                  fontSize: '1.25rem',
                  letterSpacing: '-0.04em',
                  color: '#F0F0F5',
                }}>
                  LookiJob<span style={{ color: '#00E5A0' }}>.</span>
                </span>
              </Link>

              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                {[
                  { href: '/login',    label: 'Login' },
                  { href: '/register', label: 'Cadastro' },
                  { href: '#features', label: 'Recursos' },
                  { href: '#pricing',  label: 'Preços' },
                ].map((link) => (
                  <Link key={link.href} href={link.href} style={{
                    fontSize: '0.9375rem',
                    fontWeight: 500,
                    color: 'var(--text-3)',
                    textDecoration: 'none',
                    transition: 'color 0.15s',
                  }}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div style={{
              fontSize: '0.875rem',
              color: 'var(--text-3)',
              textAlign: 'center',
            }}>
              © {new Date().getFullYear()} LookiJob. Todos os direitos reservados.
            </div>
          </div>
        </footer>

      </div>
    </>
  )
}
