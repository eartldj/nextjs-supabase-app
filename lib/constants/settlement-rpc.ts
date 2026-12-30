// 정산 관련 DB 함수·테이블 이름, 조회 컬럼, 고정 오류 코드.
export const SETTLEMENT_RPC = {
  SAVE: 'save_settlement',
  SET_STATUS: 'set_remittance_status',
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
  ITEM_NOT_FOUND: 'item_not_found',
  AMOUNT_CHANGED: 'amount_changed',
  INVALID_TRANSITION: 'invalid_transition',
} as const

// 화면이 낡아서 생기는 오류. 목록을 다시 읽어 최신 상태를 보여 준다
export const SETTLEMENT_STALE_ERRORS: readonly string[] = [
  SETTLEMENT_RPC_ERROR.ITEM_NOT_FOUND,
  SETTLEMENT_RPC_ERROR.AMOUNT_CHANGED,
  SETTLEMENT_RPC_ERROR.INVALID_TRANSITION,
]

export const SETTLEMENT_LOG_MESSAGES = {
  FETCH: '[settlement] 정산 조회 실패',
  SAVE_FAILED: '[settlement] 정산 저장 실패',
  STATUS_FAILED: '[settlement] 송금 상태 변경 실패',
} as const
