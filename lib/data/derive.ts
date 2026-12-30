// 화면에 필요한 파생 값. DB 저장 값이 아니라 응답·좌석 기록에서 계산한다.
import {
  EVENT_PHASE,
  EVENT_STATUS,
  RESPONSE_STATUS,
  type EventPhase,
  type EventStatus,
  type ResponseStatus,
} from '@/lib/constants/status'
import type { HomeEventItem, HomeTodo } from '@/lib/data/repository'
import type { Event, EventResponse } from '@/lib/types/domain'

// DB의 문자열 값을 앱 상수로 좁힌다
export function toEventStatus(value: string): EventStatus {
  return value === EVENT_STATUS.CANCELLED
    ? EVENT_STATUS.CANCELLED
    : EVENT_STATUS.SCHEDULED
}

export function toResponseStatus(value: string | undefined): ResponseStatus {
  const found = Object.values(RESPONSE_STATUS).find((s) => s === value)
  return found ?? RESPONSE_STATUS.UNANSWERED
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

// 응답 기록이 없으면 미응답으로 파생한다 (DB에는 미응답을 저장하지 않음)
export function deriveResponseStatus(
  userId: string,
  responses: readonly EventResponse[],
): ResponseStatus {
  const found = responses.find((response) => response.user_id === userId)
  return found ? found.status : RESPONSE_STATUS.UNANSWERED
}

export function countAttending(responses: readonly EventResponse[]): number {
  return responses.filter(
    (response) => response.status === RESPONSE_STATUS.ATTENDING,
  ).length
}

// 정원이 없으면(null) 잔여 좌석도 계산하지 않는다
export function getRemainingSeats(
  capacity: number | null,
  attending: number,
): number | null {
  if (capacity === null) return null
  return Math.max(capacity - attending, 0)
}

export function isEventFull(
  capacity: number | null,
  attending: number,
): boolean {
  return capacity !== null && attending >= capacity
}

export function isUpcoming(startsAt: string, now: Date): boolean {
  return new Date(startsAt).getTime() > now.getTime()
}

export function compareByStartAsc(a: Event, b: Event): number {
  return new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
}

export function compareByStartDesc(a: Event, b: Event): number {
  return compareByStartAsc(b, a)
}

// 화면에 보여 줄 이벤트 단계. 취소는 상태가 우선이고, 나머지는 시작 시각으로 예정·종료를 나눈다.
export function getEventPhase(
  event: Pick<Event, 'status' | 'starts_at'>,
  now: Date,
): EventPhase {
  if (event.status === EVENT_STATUS.CANCELLED) return EVENT_PHASE.CANCELLED
  return isUpcoming(event.starts_at, now)
    ? EVENT_PHASE.UPCOMING
    : EVENT_PHASE.PAST
}
