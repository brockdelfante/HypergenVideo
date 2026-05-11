'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AuthGate from '@/components/AuthGate'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/projects')
  }, [router])

  return <AuthGate>{null}</AuthGate>
}
