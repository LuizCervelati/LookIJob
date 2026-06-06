'use client'

import { useEffect } from 'react'

interface TrackPageViewProps {
  cvId: string
  linkCode?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  utmContent?: string
}

export function TrackPageView({
  cvId,
  linkCode,
  utmSource,
  utmMedium,
  utmCampaign,
  utmTerm,
  utmContent,
}: TrackPageViewProps) {
  useEffect(() => {
    const payload = {
      cv_id: cvId,
      link_code: linkCode,
      referer: document.referrer || undefined,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
    }

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {
      // silent — tracking never breaks the page
    })
  }, [cvId]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
