// 관리자 화면 응답을 만든다. 권한 검사는 호출하는 쪽(repository)이 끝낸 뒤에 부른다.
// 월 경계는 UTC 기준으로 잡아 서버와 브라우저 시간대에 상관없이 같은 결과를 낸다.
import { USER_ROLE } from '@/lib/constants/role'
import {
  EVENT_PHASE,
  REMITTANCE_STATUS,
  type EventPhase,
} from '@/lib/constants/status'
import type {
  AdminCardValue,
  AdminCards,
  AdminDashboard,
  AdminEventRow,
  AdminMonthlyPoint,
  AdminStats,
  AdminUserRow,
} from '@/lib/data/repository'
import { countAttending, getEventPhase, isUpcoming } from '@/lib/data/derive'
import { maskEmail } from '@/lib/privacy/mask-email'
import { displayNameOf, groupNameOf } from './access'
import type { DummyAccount, DummySeed } from './seed'

const RECENT_LIMIT = 3
// 증감률은 백분율로 표시한다
const PERCENT_SCALE = 100
const STATS_MONTHS = 6

type Dated = { created_at: string }

// 기준 시각에서 몇 달 떨어진 달의 첫째 날 (UTC 밀리초)
export function monthStart(now: Date, offsetMonths: number): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetMonths, 1)
}

function countBetween(
  items: readonly Dated[],
  from: number,
  to: number,
): number {
  return items.filter((item) => {
    const time = Date.parse(item.created_at)
    return time >= from && time < to
  }).length
}

// 전월 값이 0이면 증감률을 낼 수 없으므로 null을 돌려준다
export function deltaPercent(current: number, previous: number): number | null {
  if (previous === 0) return null
  return Math.round(((current - previous) / previous) * PERCENT_SCALE)
}

function cardValue(current: number, previous: number): AdminCardValue {
  return { value: current, deltaPercent: deltaPercent(current, previous) }
}

export function buildAdminCards(seed: DummySeed, now: Date): AdminCards {
  const thisMonth = monthStart(now, 0)
  const lastMonth = monthStart(now, -1)
  const events = seed.events
  const accounts = seed.accounts
  return {
    totalEvents: cardValue(events.length, countBetween(events, 0, thisMonth)),
    totalUsers: cardValue(
      accounts.length,
      countBetween(accounts, 0, thisMonth),
    ),
    ongoingEvents: events.filter(
      (event) => getEventPhase(event, now) === EVENT_PHASE.UPCOMING,
    ).length,
    newEventsThisMonth: cardValue(
      countBetween(events, thisMonth, Infinity),
      countBetween(events, lastMonth, thisMonth),
    ),
  }
}

export function toAdminEventRow(
  seed: DummySeed,
  eventId: string,
  now: Date,
): AdminEventRow {
  const event = seed.events.find((candidate) => candidate.id === eventId)
  if (!event) throw new Error('이벤트를 찾을 수 없습니다')
  const phase = getEventPhase(event, now)
  const responses = seed.responses.filter(
    (response) => response.event_id === event.id,
  )
  return {
    id: event.id,
    title: event.title,
    startsAt: event.starts_at,
    createdAt: event.created_at,
    imageUrl: event.image_url,
    phase,
    hostName: displayNameOf(seed, event.host_id),
    groupName: groupNameOf(seed, event.group_id),
    attendingCount: countAttending(responses),
    capacity: event.capacity,
    canCancel: phase === EVENT_PHASE.UPCOMING,
    canRestore:
      phase === EVENT_PHASE.CANCELLED && isUpcoming(event.starts_at, now),
  }
}

// 최신 생성 순으로 이벤트 행을 만든다
export function buildAdminEventRows(
  seed: DummySeed,
  now: Date,
): AdminEventRow[] {
  return [...seed.events]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((event) => toAdminEventRow(seed, event.id, now))
}

function countEventsOf(seed: DummySeed, userId: string): number {
  const eventIds = new Set(
    seed.responses
      .filter((response) => response.user_id === userId)
      .map((response) => response.event_id),
  )
  return eventIds.size
}

export function toAdminUserRow(
  seed: DummySeed,
  account: DummyAccount,
  viewerId: string | null,
): AdminUserRow {
  const isSelf = account.id === viewerId
  return {
    id: account.id,
    displayName: account.display_name,
    maskedEmail: maskEmail(account.email),
    avatarUrl: account.avatar_url,
    status: account.status,
    role: account.role,
    createdAt: account.created_at,
    groupCount: seed.groupMembers.filter(
      (member) => member.user_id === account.id,
    ).length,
    eventCount: countEventsOf(seed, account.id),
    isSelf,
    canSuspend: !isSelf && account.role === USER_ROLE.USER,
  }
}

// 가입일이 최근인 순서로 사용자 행을 만든다
export function buildAdminUserRows(
  seed: DummySeed,
  viewerId: string | null,
): AdminUserRow[] {
  return [...seed.accounts]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((account) => toAdminUserRow(seed, account, viewerId))
}

export function buildAdminDashboard(
  seed: DummySeed,
  now: Date,
  viewerId: string | null,
): AdminDashboard {
  return {
    cards: buildAdminCards(seed, now),
    recentEvents: buildAdminEventRows(seed, now).slice(0, RECENT_LIMIT),
    recentUsers: buildAdminUserRows(seed, viewerId).slice(0, RECENT_LIMIT),
  }
}

function monthlyPoint(
  seed: DummySeed,
  now: Date,
  offsetMonths: number,
): AdminMonthlyPoint {
  const from = monthStart(now, offsetMonths)
  const to = monthStart(now, offsetMonths + 1)
  return {
    label: `${new Date(from).getUTCMonth() + 1}월`,
    users: countBetween(seed.accounts, from, to),
    events: countBetween(seed.events, from, to),
  }
}

function phaseCountsOf(seed: DummySeed, now: Date): Record<EventPhase, number> {
  const counts: Record<EventPhase, number> = {
    [EVENT_PHASE.UPCOMING]: 0,
    [EVENT_PHASE.PAST]: 0,
    [EVENT_PHASE.CANCELLED]: 0,
  }
  for (const event of seed.events) {
    counts[getEventPhase(event, now)] += 1
  }
  return counts
}

export function buildAdminStats(seed: DummySeed, now: Date): AdminStats {
  const monthly = Array.from({ length: STATS_MONTHS }, (_, index) =>
    monthlyPoint(seed, now, index - (STATS_MONTHS - 1)),
  )
  return {
    monthly,
    phaseCounts: phaseCountsOf(seed, now),
    groupCount: seed.groups.length,
    unpaidCount: seed.settlementItems.filter(
      (item) => item.status === REMITTANCE_STATUS.UNPAID,
    ).length,
  }
}
