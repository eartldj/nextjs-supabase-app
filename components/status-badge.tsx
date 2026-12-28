import { cva, type VariantProps } from 'class-variance-authority'

import { Badge } from '@/components/ui/badge'
import {
  EVENT_PHASE,
  EVENT_PHASE_LABELS,
  REMITTANCE_STATUS,
  REMITTANCE_STATUS_LABELS,
  RESPONSE_STATUS,
  RESPONSE_STATUS_LABELS,
  type EventPhase,
  type RemittanceStatus,
  type ResponseStatus,
} from '@/lib/constants/status'
import { cn } from '@/lib/utils'

const statusBadgeVariants = cva('whitespace-nowrap border-transparent', {
  variants: {
    tone: {
      neutral: 'bg-muted text-muted-foreground',
      info: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
      success:
        'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
      warning:
        'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
      danger: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
    },
  },
})

type StatusTone = NonNullable<VariantProps<typeof statusBadgeVariants>['tone']>

const RESPONSE_TONES: Record<ResponseStatus, StatusTone> = {
  [RESPONSE_STATUS.UNANSWERED]: 'neutral',
  [RESPONSE_STATUS.ATTENDING]: 'success',
  [RESPONSE_STATUS.MAYBE]: 'warning',
  [RESPONSE_STATUS.DECLINED]: 'danger',
}

const REMITTANCE_TONES: Record<RemittanceStatus, StatusTone> = {
  [REMITTANCE_STATUS.UNPAID]: 'warning',
  [REMITTANCE_STATUS.SENT]: 'info',
  [REMITTANCE_STATUS.CONFIRMED]: 'success',
}

const EVENT_TONES: Record<EventPhase, StatusTone> = {
  [EVENT_PHASE.UPCOMING]: 'info',
  [EVENT_PHASE.PAST]: 'neutral',
  [EVENT_PHASE.CANCELLED]: 'danger',
}

// kind와 status를 묶어 두어 다른 종류의 상태 값을 넘기면 타입 오류가 나게 한다
type StatusBadgeTarget =
  | { kind: 'response'; status: ResponseStatus }
  | { kind: 'remittance'; status: RemittanceStatus }
  | { kind: 'event'; status: EventPhase }

export type StatusBadgeProps = StatusBadgeTarget & { className?: string }

function getStatusLabel(target: StatusBadgeTarget): string {
  switch (target.kind) {
    case 'response':
      return RESPONSE_STATUS_LABELS[target.status]
    case 'remittance':
      return REMITTANCE_STATUS_LABELS[target.status]
    case 'event':
      return EVENT_PHASE_LABELS[target.status]
  }
}

function getStatusTone(target: StatusBadgeTarget): StatusTone {
  switch (target.kind) {
    case 'response':
      return RESPONSE_TONES[target.status]
    case 'remittance':
      return REMITTANCE_TONES[target.status]
    case 'event':
      return EVENT_TONES[target.status]
  }
}

export function StatusBadge({ className, ...target }: StatusBadgeProps) {
  const tone = getStatusTone(target)

  return (
    <Badge
      variant="outline"
      className={cn(statusBadgeVariants({ tone }), className)}
    >
      {getStatusLabel(target)}
    </Badge>
  )
}
