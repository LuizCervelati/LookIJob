import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://lookijob.com'
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/cv/'],
        disallow: ['/dashboard/', '/settings/', '/analytics/', '/links/', '/api/'],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  }
}
