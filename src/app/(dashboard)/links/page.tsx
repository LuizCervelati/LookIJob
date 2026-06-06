import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/db/profiles'
import { getLinksByUserId } from '@/lib/db/cv-links'
import { getCurriculoByUserId } from '@/lib/db/curriculos'
import LinksManager from '@/components/dashboard/LinksManager'

export default async function LinksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: links }, { data: curriculo }] = await Promise.all([
    getProfileById(user.id),
    getLinksByUserId(user.id),
    getCurriculoByUserId(user.id),
  ])

  if (!profile) redirect('/login')

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  return (
    <LinksManager
      initialLinks={links ?? []}
      profile={profile}
      cvId={curriculo?.id ?? ''}
      username={profile.username}
      appUrl={appUrl}
    />
  )
}
