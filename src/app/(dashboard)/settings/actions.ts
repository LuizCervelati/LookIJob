'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type Result<T = null> = { data: T; error: null } | { data: null; error: string }

export async function updateProfile(payload: {
  full_name: string
  username: string
}): Promise<Result> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  // Check username uniqueness if changed
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', payload.username)
    .neq('id', user.id)
    .single()

  if (existing) return { data: null, error: 'Username já está em uso.' }

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: payload.full_name, username: payload.username })
    .eq('id', user.id)

  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}

export async function uploadAvatar(formData: FormData): Promise<Result<{ avatar_url: string }>> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const file = formData.get('avatar') as File | null
  if (!file || file.size === 0) return { data: null, error: 'Arquivo inválido' }
  if (file.size > 2 * 1024 * 1024) return { data: null, error: 'Tamanho máximo: 2 MB' }

  const ext = file.name.split('.').pop()
  const path = `avatars/${user.id}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('public')
    .upload(path, file, { upsert: true, contentType: file.type })

  if (uploadError) return { data: null, error: uploadError.message }

  const { data: { publicUrl } } = supabase.storage.from('public').getPublicUrl(path)

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: publicUrl })
    .eq('id', user.id)

  if (updateError) return { data: null, error: updateError.message }
  return { data: { avatar_url: publicUrl }, error: null }
}

export async function changePassword(payload: {
  new_password: string
}): Promise<Result> {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (!user || authError) return { data: null, error: 'Não autenticado' }

  const { error } = await supabase.auth.updateUser({ password: payload.new_password })
  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}

export async function deleteAccount(): Promise<Result> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}/api/account/delete`,
    { method: 'DELETE' }
  )

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { data: null, error: body.error ?? 'Erro ao excluir conta' }
  }

  redirect('/')
}
