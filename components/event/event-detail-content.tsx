import type { ComponentType } from 'react'

import { reissueEventInviteAction } from '@/app/(main)/(app)/events/actions'
import { AccessDenied } from '@/components/access-denied'
import { AttendancePanel } from '@/components/event/attendance-panel'
import { CarpoolPanel } from '@/components/event/carpool-panel'
import { EventActionBar } from '@/components/event/event-action-bar'
import { EventInfoCard } from '@/components/event/event-info-card'
import { EventHeader } from '@/components/event/event-header'
import { EventTabNav } from '@/components/event/event-tab-nav'
import { NoticesPanel } from '@/components/event/notices-panel'
import { ResponseControl } from '@/components/event/response-control'
import { SettlementPanel } from '@/components/event/settlement-panel'
import { InviteCodeCard } from '@/components/invite/invite-code-card'
import { Card, CardContent } from '@/components/ui/card'
import {
  EVENT_TAB_KEYS,
  resolveEventTab,
  type EventTabKey,
} from '@/lib/constants/event-tabs'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { EVENT_STATUS } from '@/lib/constants/status'
import { getRequestContext } from '@/lib/data'
import { isUpcoming } from '@/lib/data/derive'
import type { DataRepository, EventDetail } from '@/lib/data/repository'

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

function ResponseCard({
  detail,
  isLoggedIn,
}: {
  detail: EventDetail
  isLoggedIn: boolean
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <ResponseControl
          eventId={detail.event.id}
          initialStatus={detail.myStatus}
          isCancelled={detail.event.status === EVENT_STATUS.CANCELLED}
          isFull={detail.isFull}
          isLoggedIn={isLoggedIn}
        />
      </CardContent>
    </Card>
  )
}

function EventInviteCard({ eventId, code }: { eventId: string; code: string }) {
  return (
    <InviteCodeCard
      inviteCode={code}
      reissueDescription={EVENT_MESSAGES.INVITE_REISSUE_DESCRIPTION}
      reissueAction={reissueEventInviteAction.bind(null, eventId)}
    />
  )
}

// 모임 상세와 같은 순서: 머리글, 주최자 버튼 줄, 정보 카드, 내용 카드
function EventOverview({
  detail,
  isLoggedIn,
}: {
  detail: EventDetail
  isLoggedIn: boolean
}) {
  const { event, canManage, inviteCode } = detail
  const isCancelled = event.status === EVENT_STATUS.CANCELLED
  return (
    <>
      <EventHeader event={event} />
      {canManage && !isCancelled && (
        <EventActionBar
          eventId={event.id}
          title={event.title}
          inviteCode={inviteCode}
          canCancel={isUpcoming(event.starts_at, new Date())}
        />
      )}
      <EventInfoCard detail={detail} />
      {inviteCode && <EventInviteCard eventId={event.id} code={inviteCode} />}
      <ResponseCard detail={detail} isLoggedIn={isLoggedIn} />
    </>
  )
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
    <div className="flex flex-col gap-4">
      <EventOverview detail={detail} isLoggedIn={viewerId !== null} />
      <EventTabNav eventId={eventId} activeTab={activeTab} />
      <Card>
        <CardContent className="p-4">
          <TabPanel
            eventId={eventId}
            viewerId={viewerId}
            repository={repository}
          />
        </CardContent>
      </Card>
    </div>
  )
}
