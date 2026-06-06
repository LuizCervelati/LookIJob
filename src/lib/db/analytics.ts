import { createClient } from '@/lib/supabase/server'
import type { DeviceType } from '@/types/database'

type Result<T> = { data: T; error: null } | { data: null; error: string }

export type AnalyticsSummary = {
  totalViews: number
  uniqueViews: number
  topLinks: { tag: string; code: string; views: number }[]
  topCountries: { country: string; views: number }[]
  deviceBreakdown: { device_type: DeviceType; count: number }[]
}

export type LinkStat = {
  id: string
  tag: string
  code: string
  is_active: boolean
  view_count: number
  created_at: string
}

export type DailyView = {
  date: string
  views: number
}

export async function getAnalyticsSummary(
  userId: string,
  days: number
): Promise<Result<AnalyticsSummary>> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data: logs, error } = await supabase
    .from('cv_access_logs')
    .select('ip_hash, country, device_type, link_id')
    .eq('user_id', userId)
    .gte('created_at', since)

  if (error) return { data: null, error: error.message }

  const totalViews = logs.length
  const uniqueViews = new Set(logs.map((l) => l.ip_hash)).size

  const countryCounts = logs.reduce<Record<string, number>>((acc, l) => {
    const key = l.country ?? 'Unknown'
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})

  const topCountries = Object.entries(countryCounts)
    .map(([country, views]) => ({ country, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10)

  const deviceCounts = logs.reduce<Record<string, number>>((acc, l) => {
    acc[l.device_type] = (acc[l.device_type] ?? 0) + 1
    return acc
  }, {})

  const deviceBreakdown = Object.entries(deviceCounts).map(([device_type, count]) => ({
    device_type: device_type as DeviceType,
    count,
  }))

  const linkIds = [...new Set(logs.filter((l) => l.link_id).map((l) => l.link_id!))]
  let topLinks: AnalyticsSummary['topLinks'] = []

  if (linkIds.length > 0) {
    const { data: links } = await supabase
      .from('cv_links')
      .select('id, tag, code')
      .in('id', linkIds)

    if (links) {
      const linkViewCounts = logs.reduce<Record<string, number>>((acc, l) => {
        if (l.link_id) acc[l.link_id] = (acc[l.link_id] ?? 0) + 1
        return acc
      }, {})

      topLinks = links
        .map((l) => ({ tag: l.tag, code: l.code, views: linkViewCounts[l.id] ?? 0 }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10)
    }
  }

  return { data: { totalViews, uniqueViews, topLinks, topCountries, deviceBreakdown }, error: null }
}

export async function getLinkStats(userId: string): Promise<Result<LinkStat[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('cv_links')
    .select('id, tag, code, is_active, view_count, created_at')
    .eq('user_id', userId)
    .order('view_count', { ascending: false })
  if (error) return { data: null, error: error.message }
  return { data: data ?? [], error: null }
}

export async function getDailyViews(
  curriculoId: string,
  days: number
): Promise<Result<DailyView[]>> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data: logs, error } = await supabase
    .from('cv_access_logs')
    .select('created_at')
    .eq('cv_id', curriculoId)
    .gte('created_at', since)

  if (error) return { data: null, error: error.message }

  const dateCounts = (logs ?? []).reduce<Record<string, number>>((acc, l) => {
    const date = l.created_at.slice(0, 10)
    acc[date] = (acc[date] ?? 0) + 1
    return acc
  }, {})

  const result: DailyView[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const dateStr = d.toISOString().slice(0, 10)
    result.push({ date: dateStr, views: dateCounts[dateStr] ?? 0 })
  }

  return { data: result, error: null }
}
