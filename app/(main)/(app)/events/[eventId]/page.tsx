import { Suspense } from 'react'

import { EventDetailContent } from '@/components/event/event-detail-content'
import { LoadingState } from '@/components/loading-state'

type EventDetailProps = {
  params: Promise<{ eventId: string }>
  searchParams: Promise<{ tab?: string | string[] }>
}

// searchParams는 요청 시점에만 알 수 있으므로 Suspense 안에서 읽어 정적 셸을 유지한다.
export default function EventDetailPage(props: EventDetailProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <EventDetailContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  )
}
