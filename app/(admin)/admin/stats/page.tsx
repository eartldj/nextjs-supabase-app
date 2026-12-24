import { Suspense } from 'react'

import { StatsContent } from '@/components/admin/stats/stats-content'
import { LoadingState } from '@/components/loading-state'

export default function AdminStatsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <StatsContent />
    </Suspense>
  )
}
