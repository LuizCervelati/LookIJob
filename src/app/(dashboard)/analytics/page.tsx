import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/db/profiles'
import { getCurriculoByUserId } from '@/lib/db/curriculos'
import { getAnalyticsSummary, getLinkStats, getDailyViews } from '@/lib/db/analytics'
import AnalyticsDashboard from '@/components/dashboard/AnalyticsDashboard'

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: curriculo }] = await Promise.all([
    getProfileById(user.id),
    getCurriculoByUserId(user.id),
  ])

  if (!profile) redirect('/login')

  const cvId = curriculo?.id ?? ''

  const [{ data: summary }, { data: linkStats }, { data: dailyViews }] = await Promise.all([
    getAnalyticsSummary(user.id, 30),
    getLinkStats(user.id),
    getDailyViews(cvId, 14),
  ])

  return (
    <AnalyticsDashboard
      summary={summary ?? { totalViews: 0, uniqueViews: 0, topLinks: [], topCountries: [], deviceBreakdown: [] }}
      linkStats={linkStats ?? []}
      dailyViews={dailyViews ?? []}
      plan={profile.plan}
    />
  )
}
