// 더미 데이터의 권한 검사. 실제 구현에서는 DB의 security definer 함수가 맡는 역할이다 (Task 012).
import { USER_ROLE } from '@/lib/constants/role'
import type { Event } from '@/lib/types/domain'
import type { DummyAccount, DummySeed } from './seed'

const UNKNOWN_DISPLAY_NAME = '알 수 없음'

export function findEvent(seed: DummySeed, eventId: string): Event | undefined {
  return seed.events.find((event) => event.id === eventId)
}

export function findAccount(
  seed: DummySeed,
  userId: string,
): DummyAccount | undefined {
  return seed.accounts.find((account) => account.id === userId)
}

export function displayNameOf(seed: DummySeed, userId: string): string {
  return findAccount(seed, userId)?.display_name ?? UNKNOWN_DISPLAY_NAME
}

export function groupNameOf(
  seed: DummySeed,
  groupId: string | null,
): string | null {
  if (groupId === null) return null
  return seed.groups.find((group) => group.id === groupId)?.name ?? null
}

export function isGroupMember(
  seed: DummySeed,
  groupId: string | null,
  userId: string,
): boolean {
  if (groupId === null) return false
  return seed.groupMembers.some(
    (member) => member.group_id === groupId && member.user_id === userId,
  )
}

export function isAdmin(seed: DummySeed, viewerId: string | null): boolean {
  if (viewerId === null) return false
  return findAccount(seed, viewerId)?.role === USER_ROLE.ADMIN
}

export function canManageEvent(event: Event, viewerId: string | null): boolean {
  return viewerId !== null && event.host_id === viewerId
}

// 모임 이벤트는 모임 멤버, 단독 이벤트는 응답 기록이 있는 사람이 볼 수 있다
export function canViewEvent(
  seed: DummySeed,
  viewerId: string | null,
  event: Event,
): boolean {
  if (viewerId === null) return false
  if (canManageEvent(event, viewerId)) return true
  if (isGroupMember(seed, event.group_id, viewerId)) return true
  return seed.responses.some(
    (response) =>
      response.event_id === event.id && response.user_id === viewerId,
  )
}

// 이벤트의 명단 대상. 모임 이벤트는 모임 멤버 전원, 단독 이벤트는 응답한 사람
export function participantIds(seed: DummySeed, event: Event): string[] {
  if (event.group_id !== null) {
    return seed.groupMembers
      .filter((member) => member.group_id === event.group_id)
      .map((member) => member.user_id)
  }
  const responders = seed.responses
    .filter((response) => response.event_id === event.id)
    .map((response) => response.user_id)
  return [...new Set(responders)]
}
