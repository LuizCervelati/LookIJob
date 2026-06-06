import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/db/profiles'
import { Check, Zap, BarChart2, Link2, Globe, Bot, X } from 'lucide-react'
import CheckoutButton from '@/components/dashboard/CheckoutButton'
import PortalButton from '@/components/dashboard/PortalButton'
import type { PlanType } from '@/types/database'
import { cn } from '@/lib/utils'

const PLANS = [
  {
    key: 'free' as PlanType,
    name: 'Free',
    price: 'R$ 0',
    period: 'para sempre',
    badge: null,
    features: [
      { icon: Link2,     text: '10 links rastreaveis (total)',  ok: true  },
      { icon: BarChart2, text: 'Analytics basico (views)',       ok: true  },
      { icon: BarChart2, text: 'Analytics detalhado + tags',     ok: false },
      { icon: Globe,     text: 'Top paises e dispositivos',      ok: false },
      { icon: Link2,     text: '100 links/semana',               ok: false },
      { icon: Zap,       text: 'Links ilimitados',               ok: false },
      { icon: Bot,       text: 'IA de busca de vagas',           ok: false },
    ],
  },
  {
    key: 'plus' as PlanType,
    name: 'Plus',
    price: 'R$ 19',
    period: '/mes',
    badge: 'Mais Popular',
    features: [
      { icon: Link2,     text: '100 links/semana',               ok: true  },
      { icon: BarChart2, text: 'Analytics basico (views)',        ok: true  },
      { icon: BarChart2, text: 'Analytics detalhado + tags',      ok: true  },
      { icon: Globe,     text: 'Top paises e dispositivos',       ok: true  },
      { icon: Link2,     text: 'Links ilimitados',                ok: false },
      { icon: Zap,       text: 'Links ilimitados',                ok: false },
      { icon: Bot,       text: 'IA de busca de vagas',            ok: false },
    ],
  },
  {
    key: 'pro' as PlanType,
    name: 'Pro',
    price: 'R$ 39',
    period: '/mes',
    badge: null,
    features: [
      { icon: Link2,     text: 'Links ilimitados',               ok: true  },
      { icon: BarChart2, text: 'Analytics basico (views)',        ok: true  },
      { icon: BarChart2, text: 'Analytics detalhado + tags',      ok: true  },
      { icon: Globe,     text: 'Top paises e dispositivos',       ok: true  },
      { icon: Zap,       text: 'Links ilimitados',                ok: true  },
      { icon: Bot,       text: 'IA de busca de vagas',            ok: true  },
    ],
  },
]

export default async function UpgradePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await getProfileById(user.id)
  if (!profile) redirect('/login')

  const currentPlan = profile.plan

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-16">

      {/* Header */}
      <div className="text-center pt-4">
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#00E5A0' }}>Planos e precos</p>
        <h1
          className="font-black text-4xl mb-3"
          style={{ color: '#F0F0F5', fontFamily: 'Inter, sans-serif', letterSpacing: '-0.04em' }}
        >
          Escolha seu plano
        </h1>
        <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: 'rgba(240,240,245,0.4)' }}>
          Rastreie quem abre seu curriculo. Saiba de qual empresa, canal e campanha vem cada visita.
        </p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.key
          const isPlus = plan.key === 'plus'
          const isPro = plan.key === 'pro'

          return (
            <div
              key={plan.key}
              className={cn(
                'rounded-xl overflow-hidden flex flex-col',
                isPlus && '-translate-y-2',
              )}
              style={{
                background: '#111118',
                border: isPlus
                  ? '1px solid #00E5A0'
                  : isPro
                    ? '1px solid rgba(255,255,255,0.2)'
                    : '1px solid rgba(255,255,255,0.08)',
                boxShadow: isPlus ? '0 0 30px rgba(0,229,160,0.15)' : 'none',
              }}
            >
              {/* Header */}
              <div
                className="px-6 py-6 relative"
                style={{ background: isPlus ? 'rgba(0,229,160,0.06)' : '#16161F' }}
              >
                {plan.badge && !isCurrent && (
                  <span
                    className="absolute top-4 right-4 text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background: '#00E5A0', color: '#0A0A0F' }}
                  >
                    {plan.badge}
                  </span>
                )}
                {isCurrent && (
                  <span
                    className="absolute top-4 right-4 text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(240,240,245,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    Plano atual
                  </span>
                )}
                <h2 className="font-black text-lg mb-4" style={{ color: '#F0F0F5', fontFamily: 'Inter, sans-serif' }}>
                  {plan.name}
                </h2>
                <div className="flex items-baseline gap-1">
                  <span
                    className="font-black leading-none"
                    style={{
                      fontSize: '3rem',
                      color: '#F0F0F5',
                      fontFamily: 'Inter, sans-serif',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {plan.price}
                  </span>
                  <span className="text-sm" style={{ color: 'rgba(240,240,245,0.4)' }}>
                    {plan.period}
                  </span>
                </div>
              </div>

              {/* Features */}
              <div className="px-6 py-5 flex-1 space-y-3">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {f.ok
                      ? <Check className="w-4 h-4 flex-shrink-0" style={{ color: '#00E5A0' }} />
                      : <X className="w-4 h-4 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.1)' }} />
                    }
                    <span
                      className="text-sm"
                      style={{ color: f.ok ? '#F0F0F5' : 'rgba(240,240,245,0.2)' }}
                    >
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="px-6 pb-6">
                {isCurrent && plan.key === 'free' && (
                  <button
                    className="w-full py-2.5 text-sm font-semibold rounded-lg cursor-default"
                    disabled
                    style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(240,240,245,0.25)' }}
                  >
                    Plano atual
                  </button>
                )}

                {isCurrent && plan.key !== 'free' && (
                  <PortalButton className="w-full py-2.5 text-sm font-bold rounded-lg transition-colors text-center block hover:border-[#00E5A0]"
                    style={{ border: '1px solid rgba(0,229,160,0.3)', color: '#00E5A0' } as React.CSSProperties}
                  >
                    Gerenciar assinatura
                  </PortalButton>
                )}

                {!isCurrent && plan.key === 'free' && (
                  <button
                    className="w-full py-2.5 text-sm font-semibold rounded-lg cursor-default"
                    disabled
                    style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(240,240,245,0.25)' }}
                  >
                    Free
                  </button>
                )}

                {!isCurrent && plan.key === 'plus' && (
                  <CheckoutButton
                    plan="plus"
                    className="w-full py-2.5 text-sm font-bold rounded-lg transition-colors text-center block hover:bg-[#00CC8E]"
                    style={{ background: '#00E5A0', color: '#0A0A0F' } as React.CSSProperties}
                  >
                    Assinar Plus
                  </CheckoutButton>
                )}

                {!isCurrent && plan.key === 'pro' && (
                  <CheckoutButton
                    plan="pro"
                    className="w-full py-2.5 text-sm font-bold rounded-lg transition-colors text-center block hover:border-[rgba(255,255,255,0.4)]"
                    style={{ border: '1px solid rgba(255,255,255,0.2)', color: '#F0F0F5' } as React.CSSProperties}
                  >
                    Assinar Pro
                  </CheckoutButton>
                )}

                {isCurrent && plan.key === 'plus' && (
                  <p className="text-xs text-center mt-2" style={{ color: 'rgba(240,240,245,0.35)' }}>
                    Para upgrade para Pro, gerencie pelo portal
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* FAQ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { q: 'Posso cancelar quando quiser?', a: 'Sim. Cancele pelo portal de billing. O plano continua ativo ate o fim do periodo pago.' },
          { q: 'Links do free somem com upgrade?', a: 'Nao. Todos os links criados permanecem ativos e rastreaveis.' },
          { q: 'A IA de vagas esta disponivel?', a: 'Em breve — disponivel no lancamento do plano Pro fase 2.' },
        ].map((item) => (
          <div
            key={item.q}
            className="rounded-xl p-5"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <h3 className="font-bold text-sm mb-2" style={{ color: '#F0F0F5' }}>{item.q}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(240,240,245,0.4)' }}>{item.a}</p>
          </div>
        ))}
      </div>

    </div>
  )
}
