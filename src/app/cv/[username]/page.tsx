import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProfileByUsername } from '@/lib/db/profiles'
import { getCurriculoByUsername } from '@/lib/db/curriculos'
import { CVPublicView } from '@/components/cv/CVPublicView'
import { TrackPageView } from '@/components/cv/TrackPageView'

interface PageProps {
  params: Promise<{ username: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function str(v: string | string[] | undefined): string | undefined {
  return typeof v === 'string' ? v : undefined
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params
  const [{ data: profile }, { data: curriculo }] = await Promise.all([
    getProfileByUsername(username),
    getCurriculoByUsername(username),
  ])

  if (!profile || !curriculo) return { title: 'CV não encontrado' }

  const name = profile.full_name || profile.username
  const avatar = curriculo.avatar_url || profile.avatar_url
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://lookijob.com'
  const canonical = `${appUrl}/cv/${username}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url: canonical,
    ...(avatar ? { image: avatar } : {}),
    ...(curriculo.headline ? { jobTitle: curriculo.headline } : {}),
    ...(curriculo.location ? { address: curriculo.location } : {}),
    ...(curriculo.email ? { email: curriculo.email } : {}),
    ...(curriculo.website ? { sameAs: [curriculo.website] } : {}),
  }

  return {
    title: `${name} — CV`,
    description: curriculo.headline || `Currículo de ${name}`,
    alternates: { canonical },
    openGraph: {
      title: `${name} — CV`,
      description: curriculo.headline || `Currículo de ${name}`,
      type: 'profile',
      url: canonical,
      ...(avatar ? { images: [{ url: avatar, width: 400, height: 400 }] } : {}),
    },
    twitter: {
      card: 'summary',
      title: `${name} — CV`,
      description: curriculo.headline || undefined,
      ...(avatar ? { images: [avatar] } : {}),
    },
    other: {
      'script:ld+json': JSON.stringify(jsonLd),
    },
  }
}

export default async function CVPublicPage({ params, searchParams }: PageProps) {
  const { username } = await params
  const query = await searchParams

  const [{ data: profile, error: profileError }, { data: curriculo, error: cvError }] =
    await Promise.all([getProfileByUsername(username), getCurriculoByUsername(username)])

  if (profileError || cvError || !profile || !curriculo) {
    notFound()
  }

  return (
    <>
      <CVPublicView curriculo={curriculo} profile={profile} />
      <TrackPageView
        cvId={curriculo.id}
        linkCode={str(query.ref)}
        utmSource={str(query.utm_source)}
        utmMedium={str(query.utm_medium)}
        utmCampaign={str(query.utm_campaign)}
        utmTerm={str(query.utm_term)}
        utmContent={str(query.utm_content)}
      />
    </>
  )
}
