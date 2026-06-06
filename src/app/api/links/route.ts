import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createLink } from '@/lib/db/cv-links'
import { isFeatureAllowed } from '@/lib/plans/limits'

const createLinkSchema = z.object({
  cv_id: z.string().uuid(),
  tag: z.string().max(100).optional(),
  is_international: z.boolean().optional().default(false),
  expires_at: z.string().datetime().nullish(),
})

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = createLinkSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body', details: parsed.error.flatten() }, { status: 400 })
  }

  const { cv_id, tag, is_international, expires_at } = parsed.data

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  if (is_international && !isFeatureAllowed(profile.plan, 'international_tags')) {
    return NextResponse.json(
      { error: 'FEATURE_NOT_ALLOWED', feature: 'international_tags', plan: profile.plan },
      { status: 403 }
    )
  }

  const { data: link, error } = await createLink(user.id, {
    cv_id,
    tag,
    expires_at: expires_at ?? null,
  })

  if (error) {
    const code = (error as { code?: string }).code
    if (code === 'LINK_LIMIT_REACHED') {
      return NextResponse.json(
        { error: 'PLAN_LIMIT_EXCEEDED', plan: profile.plan },
        { status: 403 }
      )
    }
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }

  return NextResponse.json(link, { status: 201 })
}
