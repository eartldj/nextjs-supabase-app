import Link from 'next/link'

import { AccessDenied } from '@/components/access-denied'
import { EventCancelControl } from '@/components/event/event-cancel-control'
import { EventForm } from '@/components/event/event-form'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { EVENT_STATUS } from '@/lib/constants/status'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { getRequestContext } from '@/lib/data'
import { isUpcoming } from '@/lib/data/derive'
import { toDateTimeLocalValue } from '@/lib/format-datetime'
import type { EventFormInput } from '@/lib/validation/event'

type EventEditContentProps = {
  params: Promise<{ eventId: string }>
}

function CancelledNotice({ eventId }: { eventId: string }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.EDIT_CANCELLED}
      </p>
      <Button asChild variant="outline">
        <Link href={buildEventPath(eventId)}>{EVENT_MESSAGES.VIEW_DETAIL}</Link>
      </Button>
    </div>
  )
}

// 수정은 이벤트 주최자만 할 수 있고, 취소된 이벤트는 수정할 수 없다.
export async function EventEditContent({ params }: EventEditContentProps) {
  const { eventId } = await params
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getEventDetail(viewerId, eventId)
  if (!detail?.canManage) return <AccessDenied />

  const { event, groupName } = detail
  if (event.status === EVENT_STATUS.CANCELLED) {
    return <CancelledNotice eventId={event.id} />
  }
  const initial: EventFormInput = {
    title: event.title,
    startsAt: toDateTimeLocalValue(event.starts_at),
    location: event.location ?? '',
    description: event.description ?? '',
    capacity: event.capacity === null ? '' : String(event.capacity),
  }
  const canCancel = isUpcoming(event.starts_at, new Date())
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{PAGE_TITLES.EVENT_EDIT}</h1>
      <EventForm
        initial={initial}
        submitLabel={EVENT_MESSAGES.FORM_SUBMIT_EDIT}
        groupLabel={groupName ?? EVENT_MESSAGES.FORM_GROUP_SINGLE}
        target={{ mode: 'edit', eventId: event.id }}
        footer={canCancel ? <EventCancelControl eventId={event.id} /> : null}
      />
    </div>
  )
}
