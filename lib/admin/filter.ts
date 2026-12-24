// 관리자 목록의 검색과 필터. 화면 상태와 떨어진 순수 함수로 두어 나중에 서버 조회로 옮기기 쉽게 한다.
import type { EventPhase, UserStatus } from '@/lib/constants/status'
import type { AdminEventRow, AdminUserRow } from '@/lib/data/repository'

export const FILTER_ALL = 'all' as const
export type FilterValue<T extends string> = T | typeof FILTER_ALL

// 대소문자와 앞뒤 공백을 무시하고 포함 여부만 본다. 검색어가 비면 모두 통과한다.
export function matchesQuery(text: string, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  return normalized === '' || text.toLowerCase().includes(normalized)
}

export function filterEvents(
  rows: readonly AdminEventRow[],
  query: string,
  phase: FilterValue<EventPhase>,
): AdminEventRow[] {
  return rows.filter(
    (row) =>
      (phase === FILTER_ALL || row.phase === phase) &&
      (matchesQuery(row.title, query) || matchesQuery(row.hostName, query)),
  )
}

export function filterUsers(
  rows: readonly AdminUserRow[],
  query: string,
  status: FilterValue<UserStatus>,
): AdminUserRow[] {
  return rows.filter(
    (row) =>
      (status === FILTER_ALL || row.status === status) &&
      matchesQuery(row.displayName, query),
  )
}
