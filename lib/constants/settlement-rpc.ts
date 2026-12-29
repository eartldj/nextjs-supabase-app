// 정산 관련 DB 함수·테이블 이름, 조회 컬럼, 고정 오류 코드.
export const SETTLEMENT_RPC = {
  SAVE: 'save_settlement',
} as const

export const SETTLEMENT_TABLE = {
  SETTLEMENTS: 'settlements',
} as const

// 정산·계좌·대상은 RLS가 행을 거른다. 컬럼은 직접 적는다
export const SETTLEMENT_SELECT =
  'id, event_id, carpool_id, type, title, total_amount, settlement_accounts(settlement_id, bank_name, account_number, account_holder), settlement_items(user_id, amount, status)'

// DB 함수가 던지는 고정 오류 코드 (supabase/migrations/*_add_save_settlement_function.sql)
export const SETTLEMENT_RPC_ERROR = {
  EVENT_NOT_FOUND: 'event_not_found',
  SETTLEMENT_NOT_FOUND: 'settlement_not_found',
  INVALID_TITLE: 'invalid_title',
  INVALID_TOTAL: 'invalid_total',
  INVALID_ACCOUNT: 'invalid_account',
  NO_TARGET: 'no_target',
  INVALID_TARGET: 'invalid_target',
  OVER_TOTAL: 'over_total',
} as const

export const SETTLEMENT_LOG_MESSAGES = {
  FETCH: '[settlement] 정산 조회 실패',
  SAVE_FAILED: '[settlement] 정산 저장 실패',
} as const
