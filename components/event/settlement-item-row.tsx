'use client'

import { useState } from 'react'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  REMITTANCE_STATUS,
  type RemittanceStatus,
} from '@/lib/constants/status'
import { formatWon } from '@/lib/format-money'

type SettlementItemRowProps = {
  name: string
  amount: number
  initialStatus: RemittanceStatus
  isMine: boolean
  isOwner: boolean
}

type RemittanceAction = {
  next: RemittanceStatus
  label: string
  variant: 'default' | 'outline'
}

// 어떤 상태에서 어떤 버튼이 보이는지 한 표로 정한다 (Task 023 규칙).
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
  onPick,
}: {
  actions: RemittanceAction[]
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
          onClick={() => onPick(action.next)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  )
}

// 저장 연결은 Task 023에서 하며, 지금은 화면 상태만 바뀐다.
export function SettlementItemRow({
  name,
  amount,
  initialStatus,
  isMine,
  isOwner,
}: SettlementItemRowProps) {
  const [status, setStatus] = useState<RemittanceStatus>(initialStatus)
  const [message, setMessage] = useState<string | null>(null)
  const pick = (next: RemittanceStatus) => {
    setStatus(next)
    setMessage(EVENT_MESSAGES.SETTLEMENT_STATUS_PENDING)
  }

  return (
    <li className="flex flex-col gap-2 border-b py-2 last:border-b-0">
      <RemittanceHeader name={name} amount={amount} status={status} />
      <RemittanceButtons
        actions={availableActions(status, isMine, isOwner)}
        onPick={pick}
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </li>
  )
}
