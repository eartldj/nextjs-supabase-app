import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { buildEventNewPath, buildEventPath } from '@/lib/constants/routes'
import type { GroupEventItem } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'
import { StatusBadge } from '@/components/status-badge'

function EventList({ events }: { events: GroupEventItem[] }) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {GROUP_MESSAGES.EVENTS_EMPTY}
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={buildEventPath(event.id)}
            className="flex flex-col gap-1 rounded-md p-1 hover:bg-accent"
          >
            <span className="flex items-center gap-2">
              <span className="truncate font-medium">{event.title}</span>
              <StatusBadge kind="event" status={event.status} />
            </span>
            <span className="text-sm text-muted-foreground">
              {formatKoreanDateTime(event.starts_at)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

type GroupEventsSectionProps = {
  groupId: string
  upcoming: GroupEventItem[]
  past: GroupEventItem[]
  isOwner: boolean
}

// 이벤트 만들기 버튼은 주최자에게만 보이고, 모임을 미리 정해 이동한다.
export function GroupEventsSection({
  groupId,
  upcoming,
  past,
  isOwner,
}: GroupEventsSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      {isOwner && (
        <Button asChild>
          <Link href={buildEventNewPath(groupId)}>
            {GROUP_MESSAGES.CREATE_EVENT}
          </Link>
        </Button>
      )}
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">
          {GROUP_MESSAGES.EVENTS_UPCOMING_TITLE}
        </h2>
        <EventList events={upcoming} />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">
          {GROUP_MESSAGES.EVENTS_PAST_TITLE}
        </h2>
        <EventList events={past} />
      </div>
    </section>
  )
}
