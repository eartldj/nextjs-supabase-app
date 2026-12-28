import { SquarePen } from 'lucide-react'
import Link from 'next/link'

import { EventCancelControl } from '@/components/event/event-cancel-control'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventEditPath } from '@/lib/constants/routes'

// 주최자에게만 보이는 수정·취소 버튼 줄. 시작한 이벤트는 취소할 수 없다.
export function EventActionBar({
  eventId,
  canCancel,
}: {
  eventId: string
  canCancel: boolean
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="flex-1">
        <Link href={buildEventEditPath(eventId)}>
          <SquarePen aria-hidden="true" />
          {EVENT_MESSAGES.EDIT}
        </Link>
      </Button>
      {canCancel && <EventCancelControl eventId={eventId} />}
    </div>
  )
}
