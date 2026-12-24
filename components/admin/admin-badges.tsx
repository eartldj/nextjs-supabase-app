import { Badge } from '@/components/ui/badge'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import {
  EVENT_PHASE,
  USER_STATUS,
  type EventPhase,
  type UserStatus,
} from '@/lib/constants/status'

const PHASE_LABELS: Record<EventPhase, string> = {
  [EVENT_PHASE.UPCOMING]: ADMIN_MESSAGES.FILTER_UPCOMING,
  [EVENT_PHASE.PAST]: ADMIN_MESSAGES.FILTER_PAST,
  [EVENT_PHASE.CANCELLED]: ADMIN_MESSAGES.FILTER_CANCELLED,
}

const PHASE_CLASSES: Record<EventPhase, string> = {
  [EVENT_PHASE.UPCOMING]:
    'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  [EVENT_PHASE.PAST]: 'bg-muted text-muted-foreground',
  [EVENT_PHASE.CANCELLED]:
    'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
}

const USER_LABELS: Record<UserStatus, string> = {
  [USER_STATUS.ACTIVE]: ADMIN_MESSAGES.FILTER_ACTIVE,
  [USER_STATUS.SUSPENDED]: ADMIN_MESSAGES.FILTER_SUSPENDED,
}

const USER_CLASSES: Record<UserStatus, string> = {
  [USER_STATUS.ACTIVE]:
    'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
  [USER_STATUS.SUSPENDED]:
    'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
}

export function PhaseBadge({ phase }: { phase: EventPhase }) {
  return (
    <Badge
      className={`whitespace-nowrap border-transparent ${PHASE_CLASSES[phase]}`}
    >
      {PHASE_LABELS[phase]}
    </Badge>
  )
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge
      className={`whitespace-nowrap border-transparent ${USER_CLASSES[status]}`}
    >
      {USER_LABELS[status]}
    </Badge>
  )
}
