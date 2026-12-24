import { Suspense } from 'react'

import { HomeContent } from '@/components/home/home-content'
import { LoadingState } from '@/components/loading-state'

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <HomeContent />
    </Suspense>
  )
}
