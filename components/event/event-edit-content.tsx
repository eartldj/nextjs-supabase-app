import { AccessDenied } from '@/components/access-denied'
import { EventCancelControl } from '@/components/event/event-cancel-control'
import { EventForm } from '@/components/event/event-form'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { EVENT_STATUS } from '@/lib/constants/status'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { getRequestContext } from '@/lib/data'
import { toDateTimeLocalValue } from '@/lib/format-datetime'
import type { EventFormInput } from '@/lib/validation/event'

type EventEditContentProps = {
  params: Promise<{ eventId: string }>
}

// 수정은 이벤트 주최자만 할 수 있다. 취소된 이벤트는 취소 버튼을 다시 보이지 않는다.
export async function EventEditContent({ params }: EventEditContentProps) {
  const { eventId } = await params
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getEventDetail(viewerId, eventId)
  if (!detail?.canManage) return <AccessDenied />

  const { event, groupName } = detail
  const initial: EventFormInput = {
    title: event.title,
    startsAt: toDateTimeLocalValue(event.starts_at),
    location: event.location ?? '',
    description: event.description ?? '',
    capacity: event.capacity === null ? '' : String(event.capacity),
  }
  const isCancelled = event.status === EVENT_STATUS.CANCELLED
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{PAGE_TITLES.EVENT_EDIT}</h1>
      <EventForm
        initial={initial}
        submitLabel={EVENT_MESSAGES.FORM_SUBMIT_EDIT}
        groupLabel={groupName ?? EVENT_MESSAGES.FORM_GROUP_SINGLE}
        footer={isCancelled ? null : <EventCancelControl />}
      />
    </div>
  )
}
