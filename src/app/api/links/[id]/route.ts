import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteLink } from '@/lib/db/cv-links'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { error } = await deleteLink(id, user.id)
  if (error) return NextResponse.json({ error }, { status: 500 })

  await supabase.rpc('decrement_links_week' as never, { p_user_id: user.id })

  return new NextResponse(null, { status: 204 })
}
