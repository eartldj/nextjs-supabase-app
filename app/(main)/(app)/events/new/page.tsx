import { Suspense } from 'react'

import { EventNewContent } from '@/components/event/event-new-content'
import { LoadingState } from '@/components/loading-state'

type EventNewPageProps = {
  searchParams: Promise<{ groupId?: string | string[] }>
}

// 모임 이벤트는 ?groupId= 로 모임을 미리 정한다. 값이 배열이면 무시한다.
export default function EventNewPage({ searchParams }: EventNewPageProps) {
  const groupId = searchParams.then(({ groupId: raw }) =>
    typeof raw === 'string' ? raw : undefined,
  )
  return (
    <Suspense fallback={<LoadingState />}>
      <EventNewContent groupId={groupId} />
    </Suspense>
  )
}
