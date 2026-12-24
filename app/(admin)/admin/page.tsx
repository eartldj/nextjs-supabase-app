import { Suspense } from 'react'

import { DashboardContent } from '@/components/admin/dashboard/dashboard-content'
import { LoadingState } from '@/components/loading-state'

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DashboardContent />
    </Suspense>
  )
}
