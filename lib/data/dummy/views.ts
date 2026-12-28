// 더미 시드에서 화면용 반환값을 조립한다. 권한 검사는 호출하는 쪽(repository)이 끝낸 뒤에 부른다.
import {
  EVENT_STATUS,
  REMITTANCE_STATUS,
  RESPONSE_STATUS,
} from '@/lib/constants/status'
import type {
  Event,
  Group,
  Settlement,
  SettlementItem,
} from '@/lib/types/domain'
import {
  countAttending,
  deriveResponseStatus,
  getRemainingSeats,
  compareByStartAsc,
  compareByStartDesc,
  isEventFull,
  isUpcoming,
} from '@/lib/data/derive'
import type {
  Attendance,
  CarpoolView,
  EventDetail,
  GroupDetail,
  GroupSummary,
  HomeEventItem,
  HomeTodo,
  InvitePreview,
  NoticeView,
  SettlementView,
} from '@/lib/data/repository'
import {
  canManageEvent,
  displayNameOf,
  findAccount,
  groupNameOf,
  isGroupMember,
  participantIds,
} from './access'
import type { DummySeed } from './seed'

function responsesOf(seed: DummySeed, eventId: string) {
  return seed.responses.filter((response) => response.event_id === eventId)
}

export function buildHomeEvents(
  seed: DummySeed,
  viewerId: string,
  now: Date,
  visibleEvents: Event[],
): HomeEventItem[] {
  return visibleEvents
    .filter((event) => isUpcoming(event.starts_at, now))
    .sort(compareByStartAsc)
    .map((event) => ({
      event,
      groupName: groupNameOf(seed, event.group_id),
      myStatus: deriveResponseStatus(viewerId, responsesOf(seed, event.id)),
    }))
}

// 예정된 이벤트 중 응답이 없는 것만 할 일이 된다. 취소된 이벤트는 제외한다 (Task 025)
export function buildRespondTodos(items: HomeEventItem[]): HomeTodo[] {
  return items
    .filter(
      (item) =>
        item.event.status === EVENT_STATUS.SCHEDULED &&
        item.myStatus === RESPONSE_STATUS.UNANSWERED,
    )
    .map((item) => ({
      kind: 'respond',
      eventId: item.event.id,
      eventTitle: item.event.title,
      startsAt: item.event.starts_at,
    }))
}

// 미송금 정산은 이벤트가 취소되어도 할 일에 남긴다 (Task 025, PRD 가정 4)
export function buildRemitTodos(seed: DummySeed, viewerId: string): HomeTodo[] {
  return seed.settlementItems
    .filter(
      (item) =>
        item.user_id === viewerId && item.status === REMITTANCE_STATUS.UNPAID,
    )
    .flatMap((item) => {
      const settlement = seed.settlements.find(
        (candidate) => candidate.id === item.settlement_id,
      )
      if (!settlement) return []
      return [
        {
          kind: 'remit' as const,
          eventId: settlement.event_id,
          settlementId: settlement.id,
          settlementTitle: settlement.title,
          amount: item.amount,
        },
      ]
    })
}

export function buildGroupSummaries(
  seed: DummySeed,
  viewerId: string,
): GroupSummary[] {
  return seed.groups
    .filter((group) => isGroupMember(seed, group.id, viewerId))
    .map((group) => ({
      id: group.id,
      name: group.name,
      imageUrl: group.image_url,
      memberCount: seed.groupMembers.filter((m) => m.group_id === group.id)
        .length,
    }))
}

export function buildGroupDetail(
  seed: DummySeed,
  group: Group,
  viewerId: string,
  now: Date,
): GroupDetail {
  const groupEvents = seed.events.filter((event) => event.group_id === group.id)
  const { invite_code: inviteCode, ...publicGroup } = group
  const isOwner = group.owner_id === viewerId
  return {
    group: publicGroup,
    isOwner,
    inviteCode: isOwner ? inviteCode : null,
    members: seed.groupMembers
      .filter((member) => member.group_id === group.id)
      .map((member) => ({
        userId: member.user_id,
        displayName: displayNameOf(seed, member.user_id),
        isOwner: member.user_id === group.owner_id,
      })),
    upcomingEvents: groupEvents
      .filter((event) => isUpcoming(event.starts_at, now))
      .sort(compareByStartAsc),
    pastEvents: groupEvents
      .filter((event) => !isUpcoming(event.starts_at, now))
      .sort(compareByStartDesc),
  }
}

export function buildEventDetail(
  seed: DummySeed,
  event: Event,
  viewerId: string | null,
): EventDetail {
  const responses = responsesOf(seed, event.id)
  const attendingCount = countAttending(responses)
  return {
    event,
    groupName: groupNameOf(seed, event.group_id),
    canManage: canManageEvent(event, viewerId),
    myStatus:
      viewerId === null
        ? RESPONSE_STATUS.UNANSWERED
        : deriveResponseStatus(viewerId, responses),
    attendingCount,
    remainingSeats: getRemainingSeats(event.capacity, attendingCount),
    isFull: isEventFull(event.capacity, attendingCount),
  }
}

// 미응답 목록은 주최자이면서 모임 이벤트일 때만 만든다 (Task 027)
export function buildAttendance(
  seed: DummySeed,
  event: Event,
  viewerId: string | null,
): Attendance {
  const responses = responsesOf(seed, event.id)
  const rows = participantIds(seed, event).map((userId) => ({
    userId,
    displayName: displayNameOf(seed, userId),
    status: deriveResponseStatus(userId, responses),
  }))
  const showUnanswered =
    canManageEvent(event, viewerId) && event.group_id !== null
  return {
    rows,
    unanswered: showUnanswered
      ? rows.filter((row) => row.status === RESPONSE_STATUS.UNANSWERED)
      : null,
  }
}

export function buildNoticeViews(
  seed: DummySeed,
  eventId: string,
): NoticeView[] {
  return seed.notices
    .filter((notice) => notice.event_id === eventId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((notice) => ({
      ...notice,
      authorName: displayNameOf(seed, notice.author_id),
    }))
}

export function buildCarpoolViews(
  seed: DummySeed,
  eventId: string,
): CarpoolView[] {
  return seed.carpools
    .filter((carpool) => carpool.event_id === eventId)
    .map((carpool) => {
      const riders = seed.carpoolRiders
        .filter((rider) => rider.carpool_id === carpool.id)
        .map((rider) => ({
          userId: rider.user_id,
          displayName: displayNameOf(seed, rider.user_id),
        }))
      return {
        carpool,
        driverName: displayNameOf(seed, carpool.driver_id),
        riders,
        remainingSeats: carpool.seat_count - riders.length,
      }
    })
}

// 정산 항목은 주최자에게는 전부, 대상자에게는 본인 것만 보인다.
// 대상이 아닌 참여자에게는 정산 자체를 보이지 않는다 (미확정 사항 결정)
function toSettlementView(
  seed: DummySeed,
  settlement: Settlement,
  items: SettlementItem[],
): SettlementView {
  return {
    settlement,
    items: items.map((item) => ({
      userId: item.user_id,
      displayName: displayNameOf(seed, item.user_id),
      amount: item.amount,
      status: item.status,
    })),
    account:
      seed.settlementAccounts.find(
        (account) => account.settlement_id === settlement.id,
      ) ?? null,
  }
}

export function buildSettlementViews(
  seed: DummySeed,
  eventId: string,
  viewerId: string | null,
  canManage: boolean,
): SettlementView[] {
  return seed.settlements
    .filter((settlement) => settlement.event_id === eventId)
    .flatMap((settlement) => {
      const allItems = seed.settlementItems.filter(
        (item) => item.settlement_id === settlement.id,
      )
      const items = canManage
        ? allItems
        : allItems.filter((item) => item.user_id === viewerId)
      // 대상이 아닌 참여자에게는 정산 자체를 보이지 않는다
      if (!canManage && items.length === 0) return []
      return [toSettlementView(seed, settlement, items)]
    })
}

function toHostFields(seed: DummySeed, userId: string) {
  return {
    hostName: displayNameOf(seed, userId),
    hostAvatarUrl: findAccount(seed, userId)?.avatar_url ?? null,
  }
}

function toEventInvite(
  seed: DummySeed,
  event: Event,
  isLoggedIn: boolean,
): InvitePreview {
  return {
    kind: 'event',
    eventId: event.id,
    title: event.title,
    startsAt: event.starts_at,
    detail: isLoggedIn
      ? {
          description: event.description,
          location: event.location,
          imageUrl: event.image_url,
          participantCount: participantIds(seed, event).length,
          ...toHostFields(seed, event.host_id),
        }
      : null,
  }
}

function toGroupInvite(
  seed: DummySeed,
  group: Group,
  isLoggedIn: boolean,
): InvitePreview {
  return {
    kind: 'group',
    detail: isLoggedIn
      ? {
          name: group.name,
          description: group.description,
          imageUrl: group.image_url,
          participantCount: seed.groupMembers.filter(
            (member) => member.group_id === group.id,
          ).length,
          ...toHostFields(seed, group.owner_id),
        }
      : null,
  }
}

export function buildInvitePreview(
  seed: DummySeed,
  viewerId: string | null,
  inviteCode: string,
): InvitePreview | null {
  const isLoggedIn = viewerId !== null
  const event = seed.events.find(
    (candidate) => candidate.invite_code === inviteCode,
  )
  if (event) return toEventInvite(seed, event, isLoggedIn)
  const group = seed.groups.find(
    (candidate) => candidate.invite_code === inviteCode,
  )
  return group ? toGroupInvite(seed, group, isLoggedIn) : null
}
