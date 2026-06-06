import { createClient } from '@/lib/supabase/server'
import type { CvLink } from '@/types/database'

type Result<T> = { data: T; error: null } | { data: null; error: string }

export type CreateLinkInput = {
  cv_id: string
  tag?: string
  expires_at?: string | null
}

export async function getLinksByUserId(userId: string): Promise<Result<CvLink[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('cv_links')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) return { data: null, error: error.message }
  return { data: data ?? [], error: null }
}

export async function createLink(
  userId: string,
  input: CreateLinkInput
): Promise<Result<CvLink>> {
  const supabase = await createClient()

  const { data: canCreate, error: checkError } = await supabase
    .rpc('can_create_link', { p_user_id: userId })

  if (checkError) return { data: null, error: checkError.message }
  if (!canCreate) {
    return { data: null, error: 'LINK_LIMIT_REACHED' }
  }

  const code = crypto.randomUUID().replace(/-/g, '').slice(0, 8)
  const { data, error } = await supabase
    .from('cv_links')
    .insert({ ...input, user_id: userId, code })
    .select()
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function toggleLinkStatus(
  linkId: string,
  userId: string
): Promise<Result<CvLink>> {
  const supabase = await createClient()

  const { data: current, error: fetchError } = await supabase
    .from('cv_links')
    .select('is_active')
    .eq('id', linkId)
    .eq('user_id', userId)
    .single()

  if (fetchError) return { data: null, error: fetchError.message }

  const { data, error } = await supabase
    .from('cv_links')
    .update({ is_active: !current.is_active })
    .eq('id', linkId)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function deleteLink(linkId: string, userId: string): Promise<Result<true>> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('cv_links')
    .delete()
    .eq('id', linkId)
    .eq('user_id', userId)
  if (error) return { data: null, error: error.message }
  return { data: true, error: null }
}
