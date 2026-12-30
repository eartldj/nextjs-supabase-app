// 내 홈 조회 컬럼과 로그 문구. 초대 코드는 일반 조회 권한이 없어 넣지 않는다.
import { EVENT_COLUMNS } from './event-rpc'

export const HOME_EVENT_SELECT = `${EVENT_COLUMNS}, groups(name), event_responses(status)`
export const HOME_REMIT_SELECT =
  'amount, settlements!inner(id, event_id, title, created_at)'
export const HOME_GROUP_SELECT = 'id, name, image_url, group_members(count)'

export const HOME_TABLE = {
  SETTLEMENT_ITEMS: 'settlement_items',
} as const

export const HOME_LOG_MESSAGES = {
  FETCH_EVENTS: '[home] 예정 이벤트 조회 실패',
  FETCH_REMIT: '[home] 미송금 정산 조회 실패',
  FETCH_GROUPS: '[home] 내 모임 조회 실패',
} as const
