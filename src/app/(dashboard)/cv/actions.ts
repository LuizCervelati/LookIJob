'use server'

import { createClient } from '@/lib/supabase/server'
import type { SectionType, WorkModality, CnhCategory } from '@/types/database'
import type { ParsedCVData } from '@/lib/ai/parse-cv-with-claude'

type Result<T> = { data: T; error: null } | { data: null; error: string }

export async function saveDadosPessoais(payload: {
  // Apresentação
  headline: string
  bio: string
  // Contato
  email: string
  phone: string
  // Links profissionais
  website: string
  linkedin_url: string
  github_url: string
  twitter_url: string
  portfolio_url: string
  // Objetivo
  desired_role: string
  objective: string
  // Localização
  city: string
  state: string
  country: string
  // Preferências de trabalho
  work_modality: WorkModality
  salary_min: number | null
  salary_max: number | null
  availability_days: number
  // Dados pessoais BR
  birth_date: string | null
  gender: string
  nationality: string
  disability: boolean
  disability_info: string
  cnh_category: CnhCategory
  has_vehicle: boolean
  // Publicação
  is_published: boolean
}): Promise<Result<{ id: string }>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const { data: existing } = await supabase
    .from('cvs')
    .select('id')
    .eq('user_id', user.id)
    .single()

  const dbPayload = {
    ...payload,
    birth_date: payload.birth_date || null,
  }

  if (existing) {
    const { data, error } = await supabase
      .from('cvs')
      .update(dbPayload)
      .eq('id', existing.id)
      .select('id')
      .single()
    if (error) return { data: null, error: error.message }
    return { data, error: null }
  }

  const slug = user.id.replace(/-/g, '').slice(0, 12)
  const { data, error } = await supabase
    .from('cvs')
    .insert({ ...dbPayload, user_id: user.id, slug })
    .select('id')
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function createEmptyCurriculo(): Promise<Result<{ id: string }>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const { data: existing } = await supabase.from('cvs').select('id').eq('user_id', user.id).single()
  if (existing) return { data: existing, error: null }

  const slug = user.id.replace(/-/g, '').slice(0, 12)
  const { data, error } = await supabase
    .from('cvs')
    .insert({ user_id: user.id, slug })
    .select('id')
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function upsertSection(payload: {
  id?: string
  cv_id: string
  type: SectionType
  title: string
  position: number
}): Promise<Result<{ id: string }>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const { data: cv } = await supabase.from('cvs').select('id').eq('id', payload.cv_id).eq('user_id', user.id).single()
  if (!cv) return { data: null, error: 'Não autorizado' }

  if (payload.id) {
    const { data, error } = await supabase
      .from('cv_sections')
      .update({ title: payload.title })
      .eq('id', payload.id)
      .eq('cv_id', payload.cv_id)
      .select('id')
      .single()
    if (error) return { data: null, error: error.message }
    return { data, error: null }
  }

  const { data, error } = await supabase
    .from('cv_sections')
    .insert(payload)
    .select('id')
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function upsertItem(payload: {
  id?: string
  section_id: string
  title: string
  subtitle: string
  description: string
  location: string
  url: string
  start_date: string | null
  end_date: string | null
  is_current: boolean
  position: number
}): Promise<Result<{ id: string }>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const { data: section } = await supabase
    .from('cv_sections')
    .select('id, cv_id')
    .eq('id', payload.section_id)
    .single()
  if (!section) return { data: null, error: 'Não autorizado' }

  const { data: cv } = await supabase
    .from('cvs')
    .select('id')
    .eq('id', section.cv_id)
    .eq('user_id', user.id)
    .single()
  if (!cv) return { data: null, error: 'Não autorizado' }

  if (payload.id) {
    const { id, ...rest } = payload
    const { data, error } = await supabase
      .from('cv_items')
      .update(rest)
      .eq('id', id)
      .eq('section_id', payload.section_id)
      .select('id')
      .single()
    if (error) return { data: null, error: error.message }
    return { data, error: null }
  }

  const { id: _id, ...insert } = payload
  const { data, error } = await supabase
    .from('cv_items')
    .insert(insert)
    .select('id')
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function deleteItem(itemId: string): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { error: 'Não autenticado' }

  const { data: item } = await supabase
    .from('cv_items')
    .select('id, section_id')
    .eq('id', itemId)
    .single()
  if (!item) return { error: 'Não autorizado' }

  const { data: section } = await supabase
    .from('cv_sections')
    .select('id, cv_id')
    .eq('id', item.section_id)
    .single()
  if (!section) return { error: 'Não autorizado' }

  const { data: cv } = await supabase
    .from('cvs')
    .select('id')
    .eq('id', section.cv_id)
    .eq('user_id', user.id)
    .single()
  if (!cv) return { error: 'Não autorizado' }

  const { error } = await supabase.from('cv_items').delete().eq('id', itemId)
  return { error: error?.message ?? null }
}

export async function upsertSkillsSection(payload: {
  cv_id: string
  skills: string[]
}): Promise<{ error: string | null }> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { error: 'Não autenticado' }

  const { data: cv } = await supabase.from('cvs').select('id').eq('id', payload.cv_id).eq('user_id', user.id).single()
  if (!cv) return { error: 'Não autorizado' }

  const { data: existing } = await supabase
    .from('cv_sections')
    .select('id')
    .eq('cv_id', payload.cv_id)
    .eq('type', 'skills')
    .single()

  let sectionId: string

  if (existing) {
    sectionId = existing.id
  } else {
    const { data, error } = await supabase
      .from('cv_sections')
      .insert({ cv_id: payload.cv_id, type: 'skills', title: 'Skills', position: 99 })
      .select('id')
      .single()
    if (error) return { error: error.message }
    sectionId = data.id
  }

  await supabase.from('cv_items').delete().eq('section_id', sectionId)

  if (payload.skills.length > 0) {
    const items = payload.skills.map((skill, i) => ({
      section_id: sectionId,
      title: skill,
      position: i,
    }))
    const { error } = await supabase.from('cv_items').insert(items)
    if (error) return { error: error.message }
  }

  return { error: null }
}

// ─── Import Parsed CV ─────────────────────────────────────────────────────────

export async function importParsedCV(
  parsed: ParsedCVData
): Promise<Result<{ success: true }>> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  // Garantir que o CV existe
  const { data: existing } = await supabase
    .from('cvs')
    .select('id')
    .eq('user_id', user.id)
    .single()

  let cvId: string
  if (existing) {
    cvId = existing.id
  } else {
    const slug = user.id.replace(/-/g, '').slice(0, 12)
    const { data: newCv, error: createErr } = await supabase
      .from('cvs')
      .insert({ user_id: user.id, slug })
      .select('id')
      .single()
    if (createErr || !newCv) return { data: null, error: createErr?.message ?? 'Erro ao criar currículo' }
    cvId = newCv.id
  }

  // Salvar dados pessoais
  const p = parsed.personal
  const personalPayload = {
    headline: p.headline,
    bio: p.bio,
    email: p.email,
    phone: p.phone,
    website: p.website,
    linkedin_url: p.linkedin_url,
    github_url: p.github_url,
    twitter_url: p.twitter_url,
    portfolio_url: p.portfolio_url,
    desired_role: p.desired_role,
    objective: p.objective,
    city: p.city,
    state: p.state,
    country: p.country,
    work_modality: p.work_modality as WorkModality,
  }

  const { error: personalError } = await supabase
    .from('cvs')
    .update(personalPayload)
    .eq('id', cvId)
    .eq('user_id', user.id)
  if (personalError) return { data: null, error: personalError.message }

  // Mapeia section_type: garante valores válidos aceitos pelo banco
  const VALID_SECTION_TYPES: SectionType[] = [
    'experience', 'education', 'skills', 'projects', 'certifications',
    'languages', 'courses', 'awards', 'volunteering', 'custom',
  ]

  // Salvar seções e itens
  for (let sIdx = 0; sIdx < parsed.sections.length; sIdx++) {
    const section = parsed.sections[sIdx]
    if (!VALID_SECTION_TYPES.includes(section.type as SectionType)) continue

    // Upsert seção
    const { data: existingSection } = await supabase
      .from('cv_sections')
      .select('id')
      .eq('cv_id', cvId)
      .eq('type', section.type)
      .single()

    let sectionId: string
    if (existingSection) {
      sectionId = existingSection.id
      await supabase
        .from('cv_sections')
        .update({ title: section.title })
        .eq('id', sectionId)
    } else {
      const { data: newSection, error: sectionError } = await supabase
        .from('cv_sections')
        .insert({ cv_id: cvId, type: section.type as SectionType, title: section.title, position: sIdx })
        .select('id')
        .single()
      if (sectionError || !newSection) continue
      sectionId = newSection.id
    }

    // Substituir itens
    await supabase.from('cv_items').delete().eq('section_id', sectionId)

    if (section.items.length > 0) {
      const rows = section.items.map((item, iIdx) => ({
        section_id: sectionId,
        title: item.title,
        subtitle: item.subtitle ?? '',
        description: item.description ?? '',
        location: item.location ?? '',
        url: item.url ?? '',
        start_date: item.start_date ?? null,
        end_date: item.end_date ?? null,
        is_current: item.is_current ?? false,
        position: iIdx,
        ...(item.degree_type ? { degree_type: item.degree_type } : {}),
        ...(item.institution ? { institution: item.institution } : {}),
        ...(item.field_of_study ? { field_of_study: item.field_of_study } : {}),
        ...(item.language_level ? { language_level: item.language_level } : {}),
        ...(item.skill_level ? { skill_level: item.skill_level } : {}),
      }))

      const { error: itemsError } = await supabase.from('cv_items').insert(rows)
      if (itemsError) return { data: null, error: itemsError.message }
    }
  }

  return { data: { success: true }, error: null }
}
