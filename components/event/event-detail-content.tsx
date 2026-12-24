import type { ComponentType } from 'react'

import { AccessDenied } from '@/components/access-denied'
import { AttendancePanel } from '@/components/event/attendance-panel'
import { CarpoolPanel } from '@/components/event/carpool-panel'
import { EventHeader } from '@/components/event/event-header'
import { EventTabNav } from '@/components/event/event-tab-nav'
import { NoticesPanel } from '@/components/event/notices-panel'
import { ResponseControl } from '@/components/event/response-control'
import { SettlementPanel } from '@/components/event/settlement-panel'
import {
  EVENT_TAB_KEYS,
  resolveEventTab,
  type EventTabKey,
} from '@/lib/constants/event-tabs'
import { EVENT_STATUS } from '@/lib/constants/status'
import { getRequestContext } from '@/lib/data'
import type { DataRepository } from '@/lib/data/repository'

type EventDetailContentProps = {
  params: Promise<{ eventId: string }>
  searchParams: Promise<{ tab?: string | string[] }>
}

type TabPanelProps = {
  eventId: string
  viewerId: string | null
  repository: DataRepository
}

// 탭 키와 화면을 한 표로 묶는다. 새 탭은 이 표에만 추가한다.
const TAB_PANELS: Record<EventTabKey, ComponentType<TabPanelProps>> = {
  [EVENT_TAB_KEYS.NOTICES]: NoticesPanel,
  [EVENT_TAB_KEYS.ATTENDANCE]: AttendancePanel,
  [EVENT_TAB_KEYS.CARPOOL]: CarpoolPanel,
  [EVENT_TAB_KEYS.SETTLEMENT]: SettlementPanel,
}

// 이벤트 상세 본문. 참여자가 아니면 AccessDenied로 안내한다 (repository가 null을 돌려준다).
export async function EventDetailContent({
  params,
  searchParams,
}: EventDetailContentProps) {
  const { eventId } = await params
  const { tab } = await searchParams
  const activeTab = resolveEventTab(tab)
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getEventDetail(viewerId, eventId)
  if (!detail) return <AccessDenied />

  const TabPanel = TAB_PANELS[activeTab]
  return (
    <div className="flex flex-col gap-6">
      <EventHeader detail={detail} />
      <ResponseControl
        initialStatus={detail.myStatus}
        isCancelled={detail.event.status === EVENT_STATUS.CANCELLED}
        isFull={detail.isFull}
        isLoggedIn={viewerId !== null}
      />
      <EventTabNav eventId={eventId} activeTab={activeTab} />
      <TabPanel eventId={eventId} viewerId={viewerId} repository={repository} />
    </div>
  )
}
