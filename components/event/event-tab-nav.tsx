import Link from 'next/link'

import { EVENT_TABS, type EventTabKey } from '@/lib/constants/event-tabs'
import { buildEventTabPath } from '@/lib/constants/routes'

const TAB_ACTIVE_CLASS = 'border-b-2 border-foreground font-semibold -mb-px'
const TAB_INACTIVE_CLASS = 'text-muted-foreground'

// 탭은 가로로 스크롤되는 모바일 탭 바로 보여 준다.
export function EventTabNav({
  eventId,
  activeTab,
}: {
  eventId: string
  activeTab: EventTabKey
}) {
  return (
    <nav
      aria-label="이벤트 탭"
      className="-mx-4 flex gap-6 overflow-x-auto whitespace-nowrap border-b px-4 text-sm"
    >
      {EVENT_TABS.map((item) => {
        const active = item.key === activeTab
        return (
          <Link
            key={item.key}
            href={buildEventTabPath(eventId, item.key)}
            aria-current={active ? 'page' : undefined}
            className={`shrink-0 py-3 ${active ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS}`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
