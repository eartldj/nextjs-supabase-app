import { Suspense } from 'react'

import { UsersContent } from '@/components/admin/users/users-content'
import { LoadingState } from '@/components/loading-state'

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <UsersContent />
    </Suspense>
  )
}
