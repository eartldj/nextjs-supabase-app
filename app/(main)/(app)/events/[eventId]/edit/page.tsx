import { Suspense } from 'react'

import { EventEditContent } from '@/components/event/event-edit-content'
import { LoadingState } from '@/components/loading-state'

type EventEditPageProps = {
  params: Promise<{ eventId: string }>
}

export default function EventEditPage({ params }: EventEditPageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <EventEditContent params={params} />
    </Suspense>
  )
}
