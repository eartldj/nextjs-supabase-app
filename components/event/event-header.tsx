import { StatusBadge } from '@/components/status-badge'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { getEventPhase } from '@/lib/data/derive'
import type { EventDetail } from '@/lib/data/repository'

// 모임 상세와 같은 구성의 머리글. 일시·장소 같은 항목은 정보 카드가 맡는다.
export function EventHeader({ event }: { event: EventDetail['event'] }) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h1 className="break-words text-2xl font-bold">{event.title}</h1>
        <StatusBadge kind="event" status={getEventPhase(event, new Date())} />
      </div>
      <p className="whitespace-pre-line text-sm text-muted-foreground">
        {event.description ?? EVENT_MESSAGES.DESCRIPTION_EMPTY}
      </p>
    </header>
  )
}
