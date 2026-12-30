// 관리자 함수의 결과를 화면 타입으로 옮긴다.
// returns table 함수는 생성 타입에 null이 드러나지 않으므로, null이 올 수 있는 값은 여기서 타입을 넓혀 받는다.
import { ADMIN_LOG_MESSAGES } from '@/lib/constants/admin-db'
import { USER_ROLE } from '@/lib/constants/role'
import { EVENT_PHASE, USER_STATUS } from '@/lib/constants/status'
import type {
  AdminCards,
  AdminEventRow,
  AdminMonthlyPoint,
  AdminStats,
  AdminUserRow,
} from '@/lib/data/repository'
import { isUpcoming } from '@/lib/data/derive'
import { toStorageImageUrl } from '@/lib/data/image-url'
import type { Database } from '@/lib/supabase/database.types'

type Functions = Database['public']['Functions']
type Row<Name extends keyof Functions> =
  Functions[Name]['Returns'] extends (infer Item)[] ? Item : never
type Nullable<T, K extends keyof T> = Omit<T, K> & {
  [P in K]: T[P] | null
}

type DashboardRow = Nullable<
  Row<'admin_get_dashboard'>,
  'total_events_delta' | 'total_users_delta' | 'new_events_delta'
>
type EventRow = Nullable<
  Row<'admin_list_events'>,
  'image_url' | 'group_name' | 'capacity'
>
type UserRow = Nullable<Row<'admin_list_users'>, 'avatar_url'>

function narrow<T extends string>(
  values: Record<string, T>,
  value: string,
  fallback: T,
): T {
  return Object.values(values).find((item) => item === value) ?? fallback
}

export function toAdminCards(row: DashboardRow): AdminCards {
  return {
    totalEvents: {
      value: row.total_events,
      deltaPercent: row.total_events_delta,
    },
    totalUsers: {
      value: row.total_users,
      deltaPercent: row.total_users_delta,
    },
    ongoingEvents: row.ongoing_events,
    newEventsThisMonth: {
      value: row.new_events_this_month,
      deltaPercent: row.new_events_delta,
    },
  }
}

export function toAdminEventRow(row: EventRow): AdminEventRow {
  const phase = narrow(EVENT_PHASE, row.phase, EVENT_PHASE.PAST)
  return {
    id: row.id,
    title: row.title,
    startsAt: row.starts_at,
    createdAt: row.created_at,
    imageUrl: toStorageImageUrl(row.image_url),
    phase,
    hostName: row.host_name,
    groupName: row.group_name,
    attendingCount: row.attending_count,
    capacity: row.capacity,
    canCancel: row.can_cancel,
    // 목록 함수는 그대로 두고 여기서 계산한다. 실제 허용 여부는 DB 함수가 다시 검사한다
    canRestore:
      phase === EVENT_PHASE.CANCELLED && isUpcoming(row.starts_at, new Date()),
  }
}

export function toAdminUserRow(row: UserRow): AdminUserRow {
  return {
    id: row.id,
    displayName: row.display_name,
    maskedEmail: row.masked_email,
    avatarUrl: toStorageImageUrl(row.avatar_url),
    status: narrow(USER_STATUS, row.status, USER_STATUS.ACTIVE),
    role: narrow(USER_ROLE, row.role, USER_ROLE.USER),
    createdAt: row.created_at,
    groupCount: row.group_count,
    eventCount: row.event_count,
    isSelf: row.is_self,
    canSuspend: row.can_suspend,
  }
}

function isMonthlyPoint(value: unknown): value is AdminMonthlyPoint {
  if (typeof value !== 'object' || value === null) return false
  const point = value as Record<string, unknown>
  return (
    typeof point.label === 'string' &&
    typeof point.users === 'number' &&
    typeof point.events === 'number'
  )
}

// jsonb는 타입이 보장되지 않으므로 형태를 확인하고, 다르면 빈 그래프 대신 오류로 알린다
function toMonthly(value: unknown): AdminMonthlyPoint[] {
  if (!Array.isArray(value) || !value.every(isMonthlyPoint)) {
    throw new Error(ADMIN_LOG_MESSAGES.INVALID_MONTHLY)
  }
  return value
}

export function toAdminStats(row: Row<'admin_get_stats'>): AdminStats {
  return {
    monthly: toMonthly(row.monthly),
    phaseCounts: {
      [EVENT_PHASE.UPCOMING]: row.upcoming_count,
      [EVENT_PHASE.PAST]: row.past_count,
      [EVENT_PHASE.CANCELLED]: row.cancelled_count,
    },
    groupCount: row.group_count,
    unpaidCount: row.unpaid_count,
  }
}
