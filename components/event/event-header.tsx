import Link from 'next/link'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventEditPath } from '@/lib/constants/routes'
import { EVENT_STATUS } from '@/lib/constants/status'
import type { EventDetail } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function capacityText(detail: EventDetail): string {
  const { event, attendingCount } = detail
  if (event.capacity === null) return EVENT_MESSAGES.CAPACITY_UNLIMITED
  return `${EVENT_MESSAGES.CAPACITY_LABEL} ${attendingCount} / ${event.capacity}`
}

function factRows(detail: EventDetail): { label: string; value: string }[] {
  const { event, groupName } = detail
  return [
    {
      label: EVENT_MESSAGES.FORM_STARTS_AT_LABEL,
      value: formatKoreanDateTime(event.starts_at),
    },
    {
      label: EVENT_MESSAGES.FORM_LOCATION_LABEL,
      value: event.location ?? EVENT_MESSAGES.LOCATION_EMPTY,
    },
    {
      label: EVENT_MESSAGES.FORM_GROUP_LABEL,
      value: groupName ?? EVENT_MESSAGES.SINGLE_EVENT,
    },
    { label: EVENT_MESSAGES.FORM_CAPACITY_LABEL, value: capacityText(detail) },
  ]
}

function EventFacts({ detail }: { detail: EventDetail }) {
  return (
    <div className="flex flex-col gap-1">
      <dl className="grid gap-1 text-sm">
        {factRows(detail).map((row) => (
          <div key={row.label} className="flex gap-2">
            <dt className="w-12 shrink-0 text-muted-foreground">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      {detail.isFull && (
        <p className="text-sm text-red-500">{EVENT_MESSAGES.CAPACITY_FULL}</p>
      )}
    </div>
  )
}

function EditLink({ eventId }: { eventId: string }) {
  return (
    <Button asChild variant="outline" className="min-h-11 self-start">
      <Link href={buildEventEditPath(eventId)}>{EVENT_MESSAGES.EDIT}</Link>
    </Button>
  )
}

// 제목, 일시, 장소, 정원, 설명을 보여 준다. 주최자에게만 수정 버튼이 보인다.
export function EventHeader({ detail }: { detail: EventDetail }) {
  const { event, canManage } = detail
  const isCancelled = event.status === EVENT_STATUS.CANCELLED
  return (
    <header className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h1 className="text-xl font-semibold leading-tight">{event.title}</h1>
        <StatusBadge kind="event" status={event.status} />
      </div>
      <EventFacts detail={detail} />
      <p className="whitespace-pre-line text-sm text-muted-foreground">
        {event.description ?? EVENT_MESSAGES.DESCRIPTION_EMPTY}
      </p>
      {canManage && !isCancelled && <EditLink eventId={event.id} />}
    </header>
  )
}
