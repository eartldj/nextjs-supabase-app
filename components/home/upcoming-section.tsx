import { MediaListItem } from '@/components/home/media-list-item'
import { PagedList } from '@/components/home/paged-list'
import { StatusBadge } from '@/components/status-badge'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { HOME_MESSAGES } from '@/lib/constants/home-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { EVENT_STATUS } from '@/lib/constants/status'
import { getEventPhase } from '@/lib/data/derive'
import type { HomeEventItem } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

// 모임 이벤트인데 이름을 못 읽으면(모임 멤버가 아님) 단독 이벤트로 보이지 않게 한다
function buildGroupLabel({ event, groupName }: HomeEventItem): string {
  if (groupName !== null) return groupName
  return event.group_id === null
    ? HOME_MESSAGES.SINGLE_EVENT_LABEL
    : EVENT_MESSAGES.GROUP_EVENT
}

function buildSummary(item: HomeEventItem): string {
  const group = buildGroupLabel(item)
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
        <PagedList
          label={HOME_MESSAGES.UPCOMING_TITLE}
          items={items.map((item) => (
            <UpcomingItem key={item.event.id} item={item} />
          ))}
        />
      )}
    </section>
  )
}
