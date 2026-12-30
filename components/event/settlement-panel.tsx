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
  candidates: SettlementCandidate[]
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

// 주최자만 대상 전원을 받으므로 부담액도 주최자에게만 계산해 보여 준다
function HostShare({ view }: { view: SettlementView }) {
  const sum = view.items.reduce((acc, item) => acc + item.amount, 0)
  return (
    <p className="text-sm text-muted-foreground">
      {EVENT_MESSAGES.SETTLEMENT_HOST_SHARE}{' '}
      {formatWon(view.settlement.total_amount - sum)}
    </p>
  )
}

// 모임을 떠난 기존 대상도 수정 화면에 남아야 저장할 때 빠지지 않는다
function withSavedTargets(
  candidates: SettlementCandidate[],
  view: SettlementView,
): SettlementCandidate[] {
  const known = new Set(candidates.map((c) => c.userId))
  const missing = view.items
    .filter((item) => !known.has(item.userId))
    .map(({ userId, displayName }) => ({
      userId,
      displayName,
      isHost: false,
      defaultSelected: false,
    }))
  return [...candidates, ...missing]
}

function EditSettlement({
  view,
  candidates,
  eventId,
}: Pick<SettlementCardProps, 'view' | 'candidates' | 'eventId'>) {
  const { settlement, account, items } = view
  return (
    <SettlementComposer
      eventId={eventId}
      candidates={withSavedTargets(candidates, view)}
      initial={{
        settlementId: settlement.id,
        title: settlement.title,
        total: settlement.total_amount,
        bank: account?.bank_name ?? '',
        accountNumber: account?.account_number ?? '',
        holder: account?.account_holder ?? '',
        items: items.map(({ userId, amount }) => ({ userId, amount })),
      }}
    />
  )
}

function ItemList({
  view,
  viewerId,
  isOwner,
  eventId,
}: Pick<SettlementCardProps, 'view' | 'viewerId' | 'isOwner' | 'eventId'>) {
  return (
    <ul className="flex flex-col">
      {view.items.map((item) => (
        <SettlementItemRow
          key={item.userId}
          eventId={eventId}
          settlementId={view.settlement.id}
          userId={item.userId}
          name={item.displayName}
          amount={item.amount}
          status={item.status}
          isMine={item.userId === viewerId}
          isOwner={isOwner}
        />
      ))}
    </ul>
  )
}

function OwnerSection({
  view,
  candidates,
  eventId,
  eventTitle,
}: Omit<SettlementCardProps, 'viewerId' | 'isOwner'>) {
  return (
    <>
      <HostShare view={view} />
      <UnpaidCopy view={view} eventId={eventId} eventTitle={eventTitle} />
      <EditSettlement view={view} candidates={candidates} eventId={eventId} />
    </>
  )
}

function SettlementCard(props: SettlementCardProps) {
  const { view, isOwner } = props
  return (
    <article className="flex flex-col gap-3 rounded-md border p-3">
      <SettlementHeader view={view} />
      <ItemList {...props} />
      {isOwner && <OwnerSection {...props} />}
    </article>
  )
}

// 대상 후보는 주최자와 참여자 전원이다. 처음에는 참석자와 주최자만 선택한다.
function toCandidates(
  rows: ResponseRow[],
  hostId: string,
): SettlementCandidate[] {
  const host = {
    userId: hostId,
    displayName: EVENT_MESSAGES.SETTLEMENT_HOST_NAME,
    isHost: true,
    defaultSelected: true,
  }
  const others = rows
    .filter((row) => row.userId !== hostId)
    .map((row) => ({
      userId: row.userId,
      displayName: row.displayName,
      isHost: false,
      defaultSelected: row.status === RESPONSE_STATUS.ATTENDING,
    }))
  return [host, ...others]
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

function PanelContent({
  views,
  ...cardProps
}: { views: SettlementView[] } & Omit<SettlementCardProps, 'view'>) {
  const { eventId, candidates, isOwner } = cardProps
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">
        {EVENT_MESSAGES.SETTLEMENT_TITLE}
      </h2>
      {isOwner && (
        <SettlementComposer eventId={eventId} candidates={candidates} />
      )}
      <SettlementList views={views} {...cardProps} />
    </section>
  )
}

function loadPanel(
  repository: DataRepository,
  viewerId: string | null,
  eventId: string,
) {
  return Promise.all([
    repository.listSettlements(viewerId, eventId),
    repository.getEventDetail(viewerId, eventId),
    repository.getAttendance(viewerId, eventId),
  ])
}

// 정산 탭. 주최자는 전체 대상을, 대상자는 본인 몫만 본다. 대상이 아닌 참여자에게는 정산이 보이지 않는다.
export async function SettlementPanel({
  eventId,
  viewerId,
  repository,
}: SettlementPanelProps) {
  const [settlements, detail, attendance] = await loadPanel(
    repository,
    viewerId,
    eventId,
  )
  if (!settlements || !detail || !attendance) return <AccessDenied />

  return (
    <PanelContent
      eventId={eventId}
      eventTitle={detail.event.title}
      viewerId={viewerId}
      isOwner={detail.canManage}
      views={settlements}
      candidates={toCandidates(attendance.rows, detail.event.host_id)}
    />
  )
}
