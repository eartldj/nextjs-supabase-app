import { MediaListItem } from '@/components/home/media-list-item'
import { StatusBadge } from '@/components/status-badge'
import { HOME_MESSAGES } from '@/lib/constants/home-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { EVENT_STATUS } from '@/lib/constants/status'
import { getEventPhase } from '@/lib/data/derive'
import type { HomeEventItem } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function buildSummary(item: HomeEventItem): string {
  const group = item.groupName ?? HOME_MESSAGES.SINGLE_EVENT_LABEL
  return `${formatKoreanDateTime(item.event.starts_at)} · ${group}`
}

function UpcomingItem({ item }: { item: HomeEventItem }) {
  const { event, myStatus } = item
  const isCancelled = event.status === EVENT_STATUS.CANCELLED
  return (
    <li>
      <MediaListItem
        href={buildEventPath(event.id)}
        imageUrl={event.image_url}
        title={event.title}
        summary={buildSummary(item)}
        trailing={
          isCancelled ? (
            <StatusBadge
              kind="event"
              status={getEventPhase(event, new Date())}
            />
          ) : (
            <StatusBadge kind="response" status={myStatus} />
          )
        }
      />
    </li>
  )
}

// 내 이벤트(예정)를 가까운 순으로 보여 준다. 배지는 취소되면 이벤트 상태, 아니면 내 응답이다.
export function UpcomingSection({ items }: { items: HomeEventItem[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{HOME_MESSAGES.UPCOMING_TITLE}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {HOME_MESSAGES.UPCOMING_EMPTY}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <UpcomingItem key={item.event.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  )
}
