'use client'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  REMITTANCE_STATUS,
  type RemittanceStatus,
} from '@/lib/constants/status'
import { formatWon } from '@/lib/format-money'
import { useRemittanceStatus } from '@/lib/hooks/use-remittance-status'

type SettlementItemRowProps = {
  eventId: string
  settlementId: string
  userId: string
  name: string
  amount: number
  status: RemittanceStatus
  isMine: boolean
  isOwner: boolean
}

type RemittanceAction = {
  next: RemittanceStatus
  label: string
  variant: 'default' | 'outline'
}

// 어떤 상태에서 어떤 버튼이 보이는지 한 표로 정한다 (DB 함수의 전환 규칙과 같다).
function availableActions(
  status: RemittanceStatus,
  isMine: boolean,
  isOwner: boolean,
): RemittanceAction[] {
  const actions: RemittanceAction[] = []
  if (isMine && status === REMITTANCE_STATUS.UNPAID) {
    actions.push({
      next: REMITTANCE_STATUS.SENT,
      label: EVENT_MESSAGES.SETTLEMENT_SEND,
      variant: 'default',
    })
  }
  if (isOwner && status === REMITTANCE_STATUS.SENT) {
    actions.push({
      next: REMITTANCE_STATUS.CONFIRMED,
      label: EVENT_MESSAGES.SETTLEMENT_CONFIRM,
      variant: 'default',
    })
  }
  if (isOwner && status !== REMITTANCE_STATUS.UNPAID) {
    actions.push({
      next: REMITTANCE_STATUS.UNPAID,
      label: EVENT_MESSAGES.SETTLEMENT_RESET,
      variant: 'outline',
    })
  }
  return actions
}

function RemittanceHeader({
  name,
  amount,
  status,
}: {
  name: string
  amount: number
  status: RemittanceStatus
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="min-w-0 truncate text-sm">{name}</span>
      <span className="flex shrink-0 items-center gap-2 text-sm">
        {formatWon(amount)}
        <StatusBadge kind="remittance" status={status} />
      </span>
    </div>
  )
}

function RemittanceButtons({
  actions,
  disabled,
  onPick,
}: {
  actions: RemittanceAction[]
  disabled: boolean
  onPick: (next: RemittanceStatus) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action.next}
          type="button"
          size="sm"
          variant={action.variant}
          disabled={disabled}
          onClick={() => onPick(action.next)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  )
}

export function SettlementItemRow({
  name,
  status,
  isMine,
  isOwner,
  ...target
}: SettlementItemRowProps) {
  const { message, isPending, change } = useRemittanceStatus(target)

  return (
    <li className="flex flex-col gap-2 border-b py-2 last:border-b-0">
      <RemittanceHeader name={name} amount={target.amount} status={status} />
      <RemittanceButtons
        actions={availableActions(status, isMine, isOwner)}
        disabled={isPending}
        onPick={change}
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </li>
  )
}
