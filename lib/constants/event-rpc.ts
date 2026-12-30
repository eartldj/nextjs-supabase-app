// 이벤트 관련 DB 함수 이름, 조회 컬럼, 고정 오류 코드.
export const EVENT_RPC = {
  CREATE: 'create_event',
  UPDATE: 'update_event',
  CANCEL: 'cancel_event',
  PREVIEW_INVITE: 'get_invite_preview',
  JOIN: 'join_event_by_code',
  GET_INVITE_CODE: 'get_event_invite_code',
  REISSUE_INVITE_CODE: 'regenerate_event_invite_code',
  RESPOND: 'set_event_response',
  LIST_ATTENDANCE: 'list_event_attendance',
  LIST_NOTICES: 'list_event_notices',
} as const

// 클라이언트는 select('*')를 쓸 수 없으므로 컬럼을 직접 적는다 (invite_code 제외)
export const EVENT_COLUMNS =
  'id, group_id, host_id, title, starts_at, location, description, capacity, status, image_url, created_at'

export const EVENT_TABLE = {
  EVENTS: 'events',
  GROUPS: 'groups',
  RESPONSES: 'event_responses',
  NOTICES: 'notices',
} as const

// DB 함수가 던지는 고정 오류 코드 (supabase/migrations/*_create_event_functions.sql)
export const EVENT_RPC_ERROR = {
  STARTS_IN_PAST: 'starts_in_past',
  CAPACITY_BELOW_ATTENDING: 'capacity_below_attending',
  ALREADY_CANCELLED: 'already_cancelled',
  NOT_CANCELLABLE: 'not_cancellable',
  EVENT_FULL: 'event_full',
  EVENT_CANCELLED: 'event_cancelled',
} as const

export const EVENT_LOG_MESSAGES = {
  CREATE_FAILED: '[event] 이벤트 생성 실패',
  UPDATE_FAILED: '[event] 이벤트 수정 실패',
  CANCEL_FAILED: '[event] 이벤트 취소 실패',
  JOIN_FAILED: '[event] 이벤트 참여 실패',
  REISSUE_FAILED: '[event] 초대 코드 재발급 실패',
  FETCH_PREVIEW: '[event] 초대 미리보기 조회 실패',
  FETCH_INVITE_CODE: '[event] 초대 코드 조회 실패',
  FETCH_EVENT: '[event] 이벤트 조회 실패',
  FETCH_GROUP_NAME: '[event] 모임 이름 조회 실패',
  FETCH_RESPONSE: '[event] 내 응답 조회 실패',
  FETCH_ATTENDING: '[event] 참석 인원 조회 실패',
  FETCH_ATTENDANCE: '[event] 참석 명단 조회 실패',
  FETCH_NOTICES: '[event] 공지 조회 실패',
  RESPOND_FAILED: '[event] 응답 저장 실패',
  CREATE_NOTICE_FAILED: '[event] 공지 저장 실패',
  UPDATE_NOTICE_FAILED: '[event] 공지 수정 실패',
  DELETE_NOTICE_FAILED: '[event] 공지 삭제 실패',
} as const
