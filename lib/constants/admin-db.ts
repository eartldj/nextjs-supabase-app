// 관리자 함수 호출에 쓰는 이름, 오류 코드, 조회 크기, 로그 문구
export const ADMIN_RPC = {
  IS_ADMIN: 'is_current_user_admin',
  GET_DASHBOARD: 'admin_get_dashboard',
  GET_STATS: 'admin_get_stats',
  LIST_EVENTS: 'admin_list_events',
  LIST_USERS: 'admin_list_users',
} as const

// DB 함수가 관리자가 아닌 호출자에게 내는 오류 메시지
export const ADMIN_ERROR_FORBIDDEN = 'forbidden'

// 함수의 페이지 크기 상한과 같아야 전체 목록을 빠짐없이 읽는다
export const ADMIN_PAGE_SIZE = 100
export const ADMIN_RECENT_LIMIT = 3

export const ADMIN_LOG_MESSAGES = {
  CHECK_ROLE: '[admin] 관리자 여부 확인 실패',
  FETCH_DASHBOARD: '[admin] 대시보드 집계 조회 실패',
  FETCH_STATS: '[admin] 통계 조회 실패',
  FETCH_EVENTS: '[admin] 이벤트 목록 조회 실패',
  FETCH_USERS: '[admin] 사용자 목록 조회 실패',
  INVALID_MONTHLY: '[admin] 월별 추이 형식이 올바르지 않음',
  EMPTY_RESULT: '[admin] 집계 결과가 비어 있음',
  RENDER: '[admin] 화면 표시 실패',
} as const
