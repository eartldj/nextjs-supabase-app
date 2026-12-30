import { CalendarDays, MapPin, UserCheck, Users } from 'lucide-react'

import { InfoRow } from '@/components/info-row'
import { Card, CardContent } from '@/components/ui/card'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import type { EventDetail } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function capacityText({ event, attendingCount }: EventDetail): string {
  if (event.capacity === null) return EVENT_MESSAGES.CAPACITY_UNLIMITED
  return `${EVENT_MESSAGES.CAPACITY_LABEL} ${attendingCount} / ${event.capacity}`
}

// 모임 이벤트인데 이름을 못 읽으면(모임 멤버가 아님) 단독 이벤트로 보이지 않게 한다
function groupText({ event, groupName }: EventDetail): string {
  if (event.group_id === null) return EVENT_MESSAGES.SINGLE_EVENT
  return groupName ?? EVENT_MESSAGES.GROUP_EVENT
}

function InfoList({ detail }: { detail: EventDetail }) {
  const { event } = detail
  return (
    <dl className="flex flex-col gap-4">
      <InfoRow
        icon={CalendarDays}
        label={EVENT_MESSAGES.FORM_STARTS_AT_LABEL}
        value={formatKoreanDateTime(event.starts_at)}
      />
      <InfoRow
        icon={MapPin}
        label={EVENT_MESSAGES.FORM_LOCATION_LABEL}
        value={event.location ?? EVENT_MESSAGES.LOCATION_EMPTY}
      />
      <InfoRow
        icon={Users}
        label={EVENT_MESSAGES.FORM_GROUP_LABEL}
        value={groupText(detail)}
      />
      <InfoRow
        icon={UserCheck}
        label={EVENT_MESSAGES.FORM_CAPACITY_LABEL}
        value={capacityText(detail)}
      />
    </dl>
  )
}

export function EventInfoCard({ detail }: { detail: EventDetail }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <InfoList detail={detail} />
        {detail.isFull && (
          <p className="text-sm text-red-500">{EVENT_MESSAGES.CAPACITY_FULL}</p>
        )}
      </CardContent>
    </Card>
  )
}
