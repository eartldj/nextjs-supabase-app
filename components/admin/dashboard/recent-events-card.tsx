import Link from 'next/link'

import { PhaseBadge } from '@/components/admin/admin-badges'
import { EventThumb } from '@/components/admin/admin-media'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { ADMIN_EVENTS_PATH } from '@/lib/constants/routes'
import type { AdminEventRow } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function RecentEventItem({ event }: { event: AdminEventRow }) {
  return (
    <li className="flex gap-3">
      <EventThumb src={event.imageUrl} title={event.title} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-medium">{event.title}</span>
          <PhaseBadge phase={event.phase} />
        </div>
        <span className="text-xs text-muted-foreground">
          {formatKoreanDateTime(event.startsAt)}
        </span>
        <span className="text-xs text-muted-foreground">
          {ADMIN_MESSAGES.HOST_PREFIX} {event.hostName} ·{' '}
          {ADMIN_MESSAGES.ATTENDING_PREFIX} {event.attendingCount}
        </span>
      </div>
    </li>
  )
}

// 최근 이벤트 3건. 목록 전체는 이벤트 관리 화면에서 본다.
export function RecentEventsCard({ events }: { events: AdminEventRow[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">
          {ADMIN_MESSAGES.RECENT_EVENTS_TITLE}
        </CardTitle>
        <Link
          href={ADMIN_EVENTS_PATH}
          className="text-sm underline-offset-4 hover:underline"
        >
          {ADMIN_MESSAGES.SEE_ALL}
        </Link>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {ADMIN_MESSAGES.EMPTY_EVENTS}
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {events.map((event) => (
              <RecentEventItem key={event.id} event={event} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
