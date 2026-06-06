'use server'

import { createClient } from '@/lib/supabase/server'
import { createLink, toggleLinkStatus, deleteLink } from '@/lib/db/cv-links'
import type { CvLink } from '@/types/database'

type Result<T> = { data: T; error: null } | { data: null; error: string; code?: string }

export async function createLinkAction(input: {
  cv_id: string
  tag: string
}): Promise<Result<CvLink>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const result = await createLink(user.id, { cv_id: input.cv_id, tag: input.tag })
  if (result.error) {
    const code = result.error === 'LINK_LIMIT_REACHED' ? result.error : undefined
    const message = code ? 'Limite de links atingido para seu plano' : result.error
    return { data: null, error: message, code }
  }
  if (!result.data) return { data: null, error: 'Falha ao criar link' }
  return { data: result.data, error: null }
}

export async function toggleLinkAction(linkId: string): Promise<Result<CvLink>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const result = await toggleLinkStatus(linkId, user.id)
  if (result.error) return { data: null, error: result.error }
  if (!result.data) return { data: null, error: 'Falha ao atualizar link' }
  return { data: result.data, error: null }
}

export async function deleteLinkAction(linkId: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { error: 'Não autenticado' }

  const result = await deleteLink(linkId, user.id)
  if (result.error) return { error: result.error }

  await supabase.rpc('decrement_links_week', { p_user_id: user.id })
  return { error: null }
}
