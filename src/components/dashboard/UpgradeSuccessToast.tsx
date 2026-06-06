'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function UpgradeSuccessToast() {
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    if (searchParams.get('upgrade') === 'success') {
      toast.success('Upgrade realizado! Seu plano já está ativo.')
      router.replace('/dashboard')
    }
  }, [searchParams, router])

  return null
}
