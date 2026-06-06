import type { PlanType, PlanUsage } from '@/types/database'

export const PLAN_LIMITS = {
  free: {
    totalLinks: 10,
    weeklyLinks: null,
    analyticsLevel: 'basic' as const,
    internationalTags: false,
    detailedAnalytics: false,
    aiSearch: false,
  },
  plus: {
    totalLinks: null,
    weeklyLinks: 100,
    analyticsLevel: 'detailed' as const,
    internationalTags: true,
    detailedAnalytics: true,
    aiSearch: false,
  },
  pro: {
    totalLinks: null,
    weeklyLinks: null,
    analyticsLevel: 'full' as const,
    internationalTags: true,
    detailedAnalytics: true,
    aiSearch: true,
  },
} satisfies Record<PlanType, {
  totalLinks: number | null
  weeklyLinks: number | null
  analyticsLevel: 'basic' | 'detailed' | 'full'
  internationalTags: boolean
  detailedAnalytics: boolean
  aiSearch: boolean
}>

export function canCreateLink(
  usage: PlanUsage,
  plan: PlanType
): { allowed: boolean; reason?: string } {
  if (plan === 'pro') return { allowed: true }

  if (plan === 'plus') {
    if (usage.linksCreatedThisWeek >= 100) {
      return { allowed: false, reason: 'Limite semanal de 100 links atingido (plano Plus).' }
    }
    return { allowed: true }
  }

  // free
  if (usage.totalLinksCreated >= 10) {
    return { allowed: false, reason: 'Limite de 10 links atingido (plano Free). Faça upgrade para criar mais.' }
  }
  return { allowed: true }
}

type Feature = 'international_tags' | 'detailed_analytics' | 'ai_search'

export function getPlanUsageLabel(
  plan: PlanType,
  linksTotal: number,
  linksWeek: number
): { used: number | null; max: number | null; label: string } {
  if (plan === 'pro') return { used: null, max: null, label: 'Ilimitado' }
  if (plan === 'plus') return { used: linksWeek, max: 100, label: `${linksWeek} / 100` }
  return { used: linksTotal, max: 10, label: `${linksTotal} / 10` }
}

export function isFeatureAllowed(plan: PlanType, feature: Feature): boolean {
  switch (feature) {
    case 'international_tags': return PLAN_LIMITS[plan].internationalTags
    case 'detailed_analytics': return PLAN_LIMITS[plan].detailedAnalytics
    case 'ai_search': return PLAN_LIMITS[plan].aiSearch
  }
}
