// 모임 관련 DB 함수 이름과 조회 컬럼. 초대 코드는 컬럼 권한이 없어 함수로만 읽는다.
export const GROUP_RPC = {
  CREATE: 'create_group',
  JOIN: 'join_group_by_code',
  CHECK_INVITE_CODE: 'is_group_invite_code',
  GET_INVITE_DETAIL: 'get_group_invite_detail',
  GET_INVITE_CODE: 'get_group_invite_code',
  REISSUE_INVITE_CODE: 'regenerate_group_invite_code',
  LIST_MEMBERS: 'list_group_members',
  DELETE: 'delete_group',
} as const

// 클라이언트는 select('*')를 쓸 수 없으므로 컬럼을 직접 적는다 (invite_code 제외)
export const GROUP_COLUMNS =
  'id, owner_id, name, description, image_url, created_at'
export const GROUP_EVENT_COLUMNS = 'id, title, starts_at, status'

export const GROUP_TABLE = {
  GROUPS: 'groups',
  EVENTS: 'events',
} as const

// DB 함수가 던지는 고정 오류 코드 (supabase/migrations/*_create_group_functions.sql)
export const GROUP_RPC_ERROR = {
  FORBIDDEN: 'forbidden',
  INVALID_INPUT: 'invalid_input',
  INVALID_CODE: 'invalid_code',
  HAS_EVENTS: 'group_has_events',
} as const

// 모임 초대 코드는 0/O, 1/I를 뺀 8자리. 형식이 다르면 DB를 부르지 않고 거절한다
export const INVITE_CODE_PATTERN = /^[2-9A-HJ-NP-Z]{8}$/
export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const GROUP_LOG_MESSAGES = {
  CREATE_FAILED: '[group] 모임 생성 실패',
  JOIN_FAILED: '[group] 모임 가입 실패',
  REISSUE_FAILED: '[group] 초대 코드 재발급 실패',
  CHECK_INVITE_FAILED: '[group] 초대 코드 확인 실패',
  UPDATE_FAILED: '[group] 모임 수정 실패',
  DELETE_FAILED: '[group] 모임 삭제 실패',
  FETCH_INVITE_DETAIL: '[group] 초대 상세 조회 실패',
  FETCH_GROUP: '[group] 모임 조회 실패',
  FETCH_MEMBERS: '[group] 멤버 목록 조회 실패',
  FETCH_EVENTS: '[group] 모임 이벤트 조회 실패',
  FETCH_INVITE_CODE: '[group] 초대 코드 조회 실패',
} as const
