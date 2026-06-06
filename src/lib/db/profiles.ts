import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types/database'

type Result<T> = { data: T; error: null } | { data: null; error: string }

export async function getProfileByUsername(username: string): Promise<Result<Profile>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function getProfileById(userId: string): Promise<Result<Profile>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>
): Promise<Result<Profile>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  if (error) return { data: null, error: error.message }
  return { data, error: null }
}
