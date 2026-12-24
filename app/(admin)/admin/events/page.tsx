import { Suspense } from 'react'

import { EventsContent } from '@/components/admin/events/events-content'
import { LoadingState } from '@/components/loading-state'

export default function AdminEventsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <EventsContent />
    </Suspense>
  )
}
