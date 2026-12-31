import Link from 'next/link'

import { PagedList } from '@/components/home/paged-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { GROUP_EVENT_PAGE_SIZE } from '@/lib/constants/limits'
import { buildEventNewPath, buildEventPath } from '@/lib/constants/routes'
import { getEventPhase } from '@/lib/data/derive'
import type { GroupEventItem } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'
import { StatusBadge } from '@/components/status-badge'

function EventItem({ event }: { event: GroupEventItem }) {
  return (
    <li>
      <Link
        href={buildEventPath(event.id)}
        className="flex flex-col gap-1 rounded-md p-1 hover:bg-accent"
      >
        <span className="flex items-center gap-2">
          <span className="truncate font-medium">{event.title}</span>
          <StatusBadge kind="event" status={getEventPhase(event, new Date())} />
        </span>
        <span className="text-sm text-muted-foreground">
          {formatKoreanDateTime(event.starts_at)}
        </span>
      </Link>
    </li>
  )
}

function EventList({
  title,
  events,
}: {
  title: string
  events: GroupEventItem[]
}) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {GROUP_MESSAGES.EVENTS_EMPTY}
      </p>
    )
  }
  return (
    <PagedList
      label={title}
      pageSize={GROUP_EVENT_PAGE_SIZE}
      items={events.map((event) => (
        <EventItem key={event.id} event={event} />
      ))}
    />
  )
}

type GroupEventsSectionProps = {
  groupId: string
  upcoming: GroupEventItem[]
  past: GroupEventItem[]
  isOwner: boolean
}

function EventGroup({
  title,
  events,
}: {
  title: string
  events: GroupEventItem[]
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <EventList title={title} events={events} />
    </div>
  )
}

// 이벤트 만들기 버튼은 주최자에게만 보이고, 모임을 미리 정해 이동한다.
export function GroupEventsSection({
  groupId,
  upcoming,
  past,
  isOwner,
}: GroupEventsSectionProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4">
        {isOwner && (
          <Button asChild>
            <Link href={buildEventNewPath(groupId)}>
              {GROUP_MESSAGES.CREATE_EVENT}
            </Link>
          </Button>
        )}
        <EventGroup
          title={GROUP_MESSAGES.EVENTS_UPCOMING_TITLE}
          events={upcoming}
        />
        <EventGroup title={GROUP_MESSAGES.EVENTS_PAST_TITLE} events={past} />
      </CardContent>
    </Card>
  )
}
