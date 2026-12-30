import { Suspense } from 'react'

import { GroupEditContent } from '@/components/group/group-edit-content'
import { LoadingState } from '@/components/loading-state'

type GroupEditPageProps = {
  params: Promise<{ groupId: string }>
}

// params는 요청 시점에만 알 수 있으므로 Suspense 안에서 읽는다.
export default function GroupEditPage({ params }: GroupEditPageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <GroupEditContent params={params} />
    </Suspense>
  )
}
