import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/db/profiles'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import DashboardHeader from '@/components/dashboard/DashboardHeader'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await getProfileById(user.id)

  if (!profile) {
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <DashboardSidebar plan={profile.plan} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader profile={profile} />
        <main className="flex-1 p-6 pb-20 md:pb-6">{children}</main>
      </div>
    </div>
  )
}
