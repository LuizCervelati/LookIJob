import { createClient } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database, DeviceType } from '@/types/database'

function serviceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

async function hashIP(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function detectDevice(ua: string): DeviceType {
  if (/ipad|tablet/i.test(ua)) return 'tablet'
  if (/mobile|android|iphone/i.test(ua)) return 'mobile'
  if (ua.length > 0) return 'desktop'
  return 'unknown'
}

function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge'
  if (/chrome/i.test(ua)) return 'Chrome'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  return 'Other'
}

function detectOS(ua: string): string {
  if (/windows/i.test(ua)) return 'Windows'
  if (/mac os/i.test(ua)) return 'macOS'
  if (/android/i.test(ua)) return 'Android'
  if (/iphone|ipad/i.test(ua)) return 'iOS'
  if (/linux/i.test(ua)) return 'Linux'
  return 'Other'
}

function getIP(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    '0.0.0.0'
  )
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      cv_id,
      link_code,
      referer,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
    } = body

    if (!cv_id || typeof cv_id !== 'string') {
      return NextResponse.json(null, { status: 204 })
    }

    const supabase = serviceClient()

    // Validate cv exists
    const { data: cv } = await supabase
      .from('cvs')
      .select('id, user_id, is_published')
      .eq('id', cv_id)
      .single() as { data: { id: string; user_id: string; is_published: boolean } | null }

    if (!cv || !cv.is_published) {
      return NextResponse.json(null, { status: 204 })
    }

    const ip = getIP(req)
    const ua = req.headers.get('user-agent') ?? ''
    const ipHash = await hashIP(ip)

    // Resolve link_id from code
    let link_id: string | null = null
    if (link_code && typeof link_code === 'string') {
      const { data: link } = await supabase
        .from('cv_links')
        .select('id')
        .eq('code', link_code)
        .eq('cv_id', cv_id)
        .eq('is_active', true)
        .single() as { data: { id: string } | null }

      if (link) {
        link_id = link.id
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.rpc as any)('increment_link_view', { p_link_id: link_id })
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('cv_access_logs').insert({
      cv_id,
      user_id: cv.user_id,
      link_id,
      ip_hash: ipHash,
      country: req.headers.get('x-vercel-ip-country') ?? req.headers.get('cf-ipcountry') ?? null,
      city: req.headers.get('x-vercel-ip-city') ?? null,
      device_type: detectDevice(ua),
      browser: detectBrowser(ua),
      os: detectOS(ua),
      referer: typeof referer === 'string' ? referer.slice(0, 500) : null,
      utm_source: typeof utm_source === 'string' ? utm_source : null,
      utm_medium: typeof utm_medium === 'string' ? utm_medium : null,
      utm_campaign: typeof utm_campaign === 'string' ? utm_campaign : null,
      utm_term: typeof utm_term === 'string' ? utm_term : null,
      utm_content: typeof utm_content === 'string' ? utm_content : null,
    })
  } catch {
    // silent — tracking error never surfaces to user
  }

  return NextResponse.json(null, { status: 204 })
}
