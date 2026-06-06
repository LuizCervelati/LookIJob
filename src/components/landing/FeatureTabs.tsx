'use client'

import { useState } from 'react'
import { FileText, Link2, BarChart2 } from 'lucide-react'

const TABS = [
  {
    id: 'cv',
    icon: FileText,
    label: 'Currículo Interativo',
    headline: 'Um currículo que trabalha por você.',
    description:
      'Crie um CV online profissional com seções dinâmicas. Atualize uma vez — todos os seus links refletem na hora. Sem PDF desatualizado circulando.',
    preview: {
      title: 'Lucas Mendes',
      subtitle: 'Engenheiro de Software · São Paulo, BR',
      tags: ['React', 'TypeScript', 'Node.js', 'AWS'],
      sections: ['Experiência', 'Educação', 'Habilidades', 'Projetos'],
    },
  },
  {
    id: 'links',
    icon: Link2,
    label: 'Links Únicos por Vaga',
    headline: 'Um link diferente para cada oportunidade.',
    description:
      'Gere links rastreáveis com tags personalizadas. Saiba exatamente qual empresa acessou, por qual canal e em qual momento da candidatura.',
    preview: {
      links: [
        { tag: 'nubank-backend', views: 3, status: 'Ativo' },
        { tag: 'ifood-senior', views: 1, status: 'Ativo' },
        { tag: 'mercado-livre-23', views: 7, status: 'Ativo' },
      ],
    },
  },
  {
    id: 'analytics',
    icon: BarChart2,
    label: 'Analytics em Tempo Real',
    headline: 'Dados que mudam como você se candidata.',
    description:
      'Veja quem abriu seu CV, de qual cidade, dispositivo e fonte. Receba notificações instantâneas. Tome decisões com dados — não com silêncio.',
    preview: {
      stats: [
        { label: 'Views hoje', value: '12' },
        { label: 'Visitantes únicos', value: '8' },
        { label: 'Taxa de abertura', value: '73%' },
      ],
      events: [
        { city: 'São Paulo', device: 'iPhone', time: 'há 2 min' },
        { city: 'Rio de Janeiro', device: 'Chrome/Mac', time: 'há 18 min' },
      ],
    },
  },
]

export function FeatureTabs() {
  const [active, setActive] = useState(0)
  const tab = TABS[active]

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1.5fr',
        gap: '2rem',
        alignItems: 'start',
      }}
      className="lj-feat-tabs-grid"
    >
      {/* Left — Tab list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {TABS.map((t, i) => {
          const Icon = t.icon
          const isActive = i === active
          return (
            <button
              key={t.id}
              onClick={() => setActive(i)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1.125rem 1.25rem',
                background: isActive ? 'rgba(0,229,160,0.06)' : 'transparent',
                border: 'none',
                borderLeft: `2px solid ${isActive ? '#00E5A0' : 'rgba(255,255,255,0.06)'}`,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.15s, border-color 0.15s',
                width: '100%',
                borderRadius: '0 6px 6px 0',
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: isActive ? 'rgba(0,229,160,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isActive ? 'rgba(0,229,160,0.2)' : 'rgba(255,255,255,0.06)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background 0.15s, border-color 0.15s',
                }}
              >
                <Icon
                  size={16}
                  style={{ color: isActive ? '#00E5A0' : '#55555F', transition: 'color 0.15s' }}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '0.9375rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#F0F0F5' : '#8B8B9E',
                    letterSpacing: '-0.01em',
                    transition: 'color 0.15s',
                  }}
                >
                  {t.label}
                </div>
                {isActive && (
                  <div
                    style={{
                      fontSize: '0.8125rem',
                      color: '#55555F',
                      marginTop: '0.25rem',
                      lineHeight: 1.5,
                    }}
                  >
                    {t.description.slice(0, 64)}...
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Right — Preview panel */}
      <div
        style={{
          background: '#16161F',
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {/* Panel header bar — terminal style */}
        <div
          style={{
            background: '#0D0D14',
            padding: '0.875rem 1.25rem',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.375rem' }}>
            {['#FF5F57', '#FFBD2E', '#28C840'].map((c, i) => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
            ))}
          </div>
          <div
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 4,
              height: 22,
              display: 'flex',
              alignItems: 'center',
              paddingLeft: '0.625rem',
            }}
          >
            <span style={{ fontSize: '0.6875rem', color: '#55555F', fontFamily: 'monospace' }}>
              lookijob.com/cv/lucas
            </span>
          </div>
        </div>

        {/* Panel content */}
        <div style={{ padding: '1.75rem' }}>
          <h3
            style={{
              fontSize: '1.125rem',
              fontWeight: 800,
              color: '#F0F0F5',
              marginBottom: '0.5rem',
              letterSpacing: '-0.03em',
            }}
          >
            {tab.headline}
          </h3>
          <p
            style={{
              fontSize: '0.9rem',
              color: '#8B8B9E',
              lineHeight: 1.65,
              marginBottom: '1.5rem',
            }}
          >
            {tab.description}
          </p>

          {/* CV preview */}
          {tab.id === 'cv' && tab.preview.title && (
            <div
              style={{
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    color: '#F0F0F5',
                    fontSize: '1rem',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {tab.preview.title}
                </div>
                <div
                  style={{
                    fontSize: '0.8125rem',
                    color: '#8B8B9E',
                    marginTop: '0.25rem',
                  }}
                >
                  {tab.preview.subtitle}
                </div>
                <div
                  style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}
                >
                  {tab.preview.tags?.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        background: 'rgba(0,229,160,0.1)',
                        color: '#00E5A0',
                        border: '1px solid rgba(0,229,160,0.2)',
                        padding: '0.2rem 0.625rem',
                        borderRadius: 4,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ padding: '0.75rem 1.25rem' }}>
                {tab.preview.sections?.map((s, i) => (
                  <div
                    key={s}
                    style={{
                      padding: '0.5rem 0',
                      borderBottom:
                        i < (tab.preview.sections?.length ?? 0) - 1
                          ? '1px solid rgba(255,255,255,0.04)'
                          : 'none',
                      fontSize: '0.8125rem',
                      color: '#8B8B9E',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <div
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: '50%',
                        background: '#00E5A0',
                        flexShrink: 0,
                        opacity: 0.6,
                      }}
                    />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Links preview */}
          {tab.id === 'links' && tab.preview.links && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {tab.preview.links.map((link) => (
                <div
                  key={link.tag}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 6,
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: '#F0F0F5',
                      fontFamily: 'monospace',
                    }}
                  >
                    /{link.tag}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span
                      style={{
                        fontSize: '0.8125rem',
                        color: '#8B8B9E',
                      }}
                    >
                      {link.views} views
                    </span>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        background: 'rgba(0,229,160,0.1)',
                        color: '#00E5A0',
                        border: '1px solid rgba(0,229,160,0.2)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 4,
                      }}
                    >
                      {link.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Analytics preview */}
          {tab.id === 'analytics' && tab.preview.stats && (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '0.625rem',
                  marginBottom: '1rem',
                }}
              >
                {tab.preview.stats.map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 6,
                      padding: '0.875rem',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '1.5rem',
                        fontWeight: 900,
                        color: '#00E5A0',
                        letterSpacing: '-0.04em',
                      }}
                    >
                      {stat.value}
                    </div>
                    <div
                      style={{
                        fontSize: '0.6875rem',
                        color: '#55555F',
                        marginTop: '0.25rem',
                      }}
                    >
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
              {tab.preview.events?.map((event) => (
                <div
                  key={event.city}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.625rem 0.875rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 6,
                    marginBottom: '0.5rem',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: '#F0F0F5',
                    }}
                  >
                    {event.city}
                  </span>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      color: '#8B8B9E',
                    }}
                  >
                    {event.device} · {event.time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
