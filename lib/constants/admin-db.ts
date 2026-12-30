// 관리자 함수 호출에 쓰는 이름, 오류 코드, 조회 크기, 로그 문구
export const ADMIN_RPC = {
  IS_ADMIN: 'is_current_user_admin',
  GET_DASHBOARD: 'admin_get_dashboard',
  GET_STATS: 'admin_get_stats',
  LIST_EVENTS: 'admin_list_events',
  LIST_USERS: 'admin_list_users',
  CANCEL_EVENT: 'admin_cancel_event',
  RESTORE_EVENT: 'admin_restore_event',
  SET_USER_STATUS: 'admin_set_user_status',
} as const

// DB 함수가 관리자가 아닌 호출자에게 내는 오류 메시지
export const ADMIN_ERROR_FORBIDDEN = 'forbidden'

// 저장 후 다시 그릴 관리자 레이아웃의 파일 경로 (route group 포함)
export const ADMIN_LAYOUT_ROUTE = '/(admin)/admin'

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
  CANCEL_EVENT: '[admin] 이벤트 취소 실패',
  RESTORE_EVENT: '[admin] 이벤트 복구 실패',
  SET_USER_STATUS: '[admin] 계정 상태 변경 실패',
  ACTION_REQUEST: '[admin] 관리 동작 요청 실패',
} as const
