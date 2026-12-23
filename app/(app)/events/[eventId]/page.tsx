import { PagePlaceholder } from '@/components/page-placeholder'
import { EVENT_TABS, resolveEventTab } from '@/lib/constants/event-tabs'
import { PAGE_TITLES } from '@/lib/constants/pages'
import Link from 'next/link'
import { Suspense } from 'react'

type EventDetailProps = {
  searchParams: Promise<{ tab?: string | string[] }>
}

const TAB_ACTIVE_CLASS = 'border-b-2 border-foreground font-semibold -mb-px'
const TAB_INACTIVE_CLASS = 'text-muted-foreground'

// searchParams는 요청 시점에만 알 수 있으므로 Suspense 안에서 읽어 정적 셸을 유지한다.
// 탭은 가로로 스크롤되는 모바일 탭 바로 보여 준다.
async function EventDetailBody({ searchParams }: EventDetailProps) {
  const { tab } = await searchParams
  const activeTab = resolveEventTab(tab)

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
            href={`?tab=${item.key}`}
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

export default function EventDetailPage({ searchParams }: EventDetailProps) {
  return (
    <div className="flex flex-col gap-4">
      <PagePlaceholder title={PAGE_TITLES.EVENT_DETAIL} />
      <Suspense fallback={null}>
        <EventDetailBody searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
