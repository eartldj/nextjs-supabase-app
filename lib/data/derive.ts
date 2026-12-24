// 화면에 필요한 파생 값. DB 저장 값이 아니라 응답·좌석 기록에서 계산한다.
import { RESPONSE_STATUS, type ResponseStatus } from '@/lib/constants/status'
import type { Event, EventResponse } from '@/lib/types/domain'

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
