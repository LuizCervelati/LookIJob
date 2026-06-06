import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurriculoByUserId } from '@/lib/db/curriculos'
import { getProfileById } from '@/lib/db/profiles'
import CVEditor from '@/components/dashboard/CVEditor'

export default async function CVPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: curriculo }] = await Promise.all([
    getProfileById(user.id),
    getCurriculoByUserId(user.id),
  ])

  if (!profile) redirect('/login')

  return (
    <CVEditor
      curriculo={curriculo}
      username={profile.username}
      userId={user.id}
    />
  )
}
