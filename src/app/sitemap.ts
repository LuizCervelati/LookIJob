import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://lookijob.com'

  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: cvs } = await (supabase as any)
    .from('cvs')
    .select('slug, updated_at')
    .eq('is_published', true) as { data: { slug: string; updated_at: string }[] | null }

  const cvUrls: MetadataRoute.Sitemap = (cvs ?? []).map((cv) => ({
    url: `${appUrl}/cv/${cv.slug}`,
    lastModified: new Date(cv.updated_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  return [
    { url: appUrl, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${appUrl}/register`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...cvUrls,
  ]
}
