import { createClient } from '@/lib/supabase/server'
import type { Curriculo, CvSection, CvItem } from '@/types/database'

type Result<T> = { data: T; error: null } | { data: null; error: string }

export type CurriculoPublic = Curriculo & {
  cv_sections: (CvSection & { cv_items: CvItem[] })[]
}

export async function getCurriculoByUsername(username: string): Promise<Result<CurriculoPublic>> {
  const supabase = await createClient()

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .single()

  if (profileError) return { data: null, error: profileError.message }

  const { data, error } = await supabase
    .from('cvs')
    .select('*, cv_sections(*, cv_items(*))')
    .eq('user_id', profile.id)
    .eq('is_published', true)
    .order('position', { referencedTable: 'cv_sections', ascending: true })
    .order('position', { referencedTable: 'cv_sections.cv_items', ascending: true })
    .single()

  if (error) return { data: null, error: error.message }
  return { data: data as CurriculoPublic, error: null }
}

export async function getCurriculoByUserId(userId: string): Promise<Result<CurriculoPublic>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('cvs')
    .select('*, cv_sections(*, cv_items(*))')
    .eq('user_id', userId)
    .order('position', { referencedTable: 'cv_sections', ascending: true })
    .order('position', { referencedTable: 'cv_sections.cv_items', ascending: true })
    .single()

  if (error) return { data: null, error: error.message }
  return { data: data as CurriculoPublic, error: null }
}

export async function upsertCurriculo(
  userId: string,
  updates: Partial<Curriculo>
): Promise<Result<Curriculo>> {
  const supabase = await createClient()

  const { data: existing } = await supabase
    .from('cvs')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (existing) {
    const { data, error } = await supabase
      .from('cvs')
      .update(updates)
      .eq('id', existing.id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) return { data: null, error: error.message }
    return { data, error: null }
  }

  const slug = updates.slug ?? userId.replace(/-/g, '').slice(0, 12)
  const { data, error } = await supabase
    .from('cvs')
    .insert({ ...updates, user_id: userId, slug })
    .select()
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}
