import { Suspense } from 'react'

import { GroupDetailContent } from '@/components/group/group-detail-content'
import { LoadingState } from '@/components/loading-state'

type GroupDetailPageProps = {
  params: Promise<{ groupId: string }>
}

// params는 요청 시점에만 알 수 있으므로 Suspense 안에서 읽는다.
export default function GroupDetailPage({ params }: GroupDetailPageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <GroupDetailContent params={params} />
    </Suspense>
  )
}
