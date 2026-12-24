import { AccessDenied } from '@/components/access-denied'
import { SettlementComposer } from '@/components/event/settlement-composer'
import { SettlementItemRow } from '@/components/event/settlement-item-row'
import { SettlementUnpaidCopy } from '@/components/event/settlement-unpaid-copy'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  REMITTANCE_STATUS,
  RESPONSE_STATUS,
  SETTLEMENT_TYPE_LABELS,
} from '@/lib/constants/status'
import type {
  ResponseRow,
  DataRepository,
  SettlementView,
} from '@/lib/data/repository'
import { formatWon } from '@/lib/format-money'
import type { SettlementCandidate } from '@/lib/hooks/use-settlement-draft'

type SettlementPanelProps = {
  eventId: string
  viewerId: string | null
  repository: DataRepository
}

function AccountInfo({ view }: { view: SettlementView }) {
  if (!view.account) return null
  const { bank_name, account_number, account_holder } = view.account
  return (
    <p className="text-sm">
      {EVENT_MESSAGES.SETTLEMENT_ACCOUNT}: {bank_name} {account_number} (
      {account_holder})
    </p>
  )
}

function SettlementHeader({ view }: { view: SettlementView }) {
  const { settlement } = view
  return (
    <header className="flex flex-col gap-1">
      <p className="text-xs text-muted-foreground">
        {SETTLEMENT_TYPE_LABELS[settlement.type]}
      </p>
      <h3 className="font-semibold">{settlement.title}</h3>
      <p className="text-sm">{formatWon(settlement.total_amount)}</p>
      <AccountInfo view={view} />
    </header>
  )
}

type SettlementCardProps = {
  view: SettlementView
  viewerId: string | null
  isOwner: boolean
  eventId: string
  eventTitle: string
}

function UnpaidCopy({
  view,
  eventId,
  eventTitle,
}: {
  view: SettlementView
  eventId: string
  eventTitle: string
}) {
  const unpaid = view.items.filter(
    (item) => item.status === REMITTANCE_STATUS.UNPAID,
  )
  if (unpaid.length === 0) return null
  return (
    <SettlementUnpaidCopy
      eventId={eventId}
      eventTitle={eventTitle}
      lines={unpaid.map((item) => ({
        name: item.displayName,
        amountText: formatWon(item.amount),
      }))}
    />
  )
}

function SettlementCard({
  view,
  viewerId,
  isOwner,
  eventId,
  eventTitle,
}: SettlementCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-md border p-3">
      <SettlementHeader view={view} />
      <ul className="flex flex-col">
        {view.items.map((item) => (
          <SettlementItemRow
            key={item.userId}
            name={item.displayName}
            amount={item.amount}
            initialStatus={item.status}
            isMine={item.userId === viewerId}
            isOwner={isOwner}
          />
        ))}
      </ul>
      {isOwner && (
        <UnpaidCopy view={view} eventId={eventId} eventTitle={eventTitle} />
      )}
    </article>
  )
}

// 정산 생성 대상 후보는 참석으로 응답한 사람이다.
function toCandidates(rows: ResponseRow[]): SettlementCandidate[] {
  return rows
    .filter((row) => row.status === RESPONSE_STATUS.ATTENDING)
    .map((row) => ({ userId: row.userId, displayName: row.displayName }))
}

function SettlementList({
  views,
  ...cardProps
}: { views: SettlementView[] } & Omit<SettlementCardProps, 'view'>) {
  if (views.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.SETTLEMENT_EMPTY}
      </p>
    )
  }
  return views.map((view) => (
    <SettlementCard key={view.settlement.id} view={view} {...cardProps} />
  ))
}

// 정산 탭. 주최자는 전체 대상을, 대상자는 본인 몫만 본다. 대상이 아닌 참여자에게는 정산이 보이지 않는다.
export async function SettlementPanel({
  eventId,
  viewerId,
  repository,
}: SettlementPanelProps) {
  const [settlements, detail, attendance] = await Promise.all([
    repository.listSettlements(viewerId, eventId),
    repository.getEventDetail(viewerId, eventId),
    repository.getAttendance(viewerId, eventId),
  ])
  if (!settlements || !detail || !attendance) return <AccessDenied />

  const isOwner = detail.canManage
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">
        {EVENT_MESSAGES.SETTLEMENT_TITLE}
      </h2>
      {isOwner && (
        <SettlementComposer candidates={toCandidates(attendance.rows)} />
      )}
      <SettlementList
        views={settlements}
        viewerId={viewerId}
        isOwner={isOwner}
        eventId={eventId}
        eventTitle={detail.event.title}
      />
    </section>
  )
}
