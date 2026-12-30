export const EMPTY_STATE_MESSAGES = {
  TITLE: '아직 내용이 없어요',
  DESCRIPTION: '새 항목이 생기면 여기에 표시됩니다.',
} as const

export const LOADING_MESSAGE = '불러오는 중입니다'

export const ERROR_MESSAGE = '문제가 발생했어요. 잠시 후 다시 시도해 주세요.'

export const RETRY_LABEL = '다시 시도'

export const COPY_MESSAGES = {
  LABEL: '복사',
  COPIED: '복사했어요',
  FALLBACK_GUIDE:
    '자동 복사를 할 수 없어요. 아래 내용을 길게 누르거나 선택해서 복사해 주세요.',
  FALLBACK_FIELD_LABEL: '복사할 내용',
  FAILURE_LOG: '클립보드 복사에 실패했습니다',
} as const

export const COPY_FEEDBACK_DURATION_MS = 2000

export const CONFIRM_DIALOG_MESSAGES = {
  CONFIRM: '확인',
  CANCEL: '취소',
} as const

export const PAGINATION_MESSAGES = {
  PREV: '이전',
  NEXT: '다음',
  NAV_SUFFIX: '페이지 이동',
} as const

export const ACTION_REQUEST_FAILED_MESSAGE =
  '요청을 보내지 못했어요. 연결을 확인하고 다시 시도해 주세요.'

export const ACTION_REQUEST_LOG_MESSAGE = 'Server Action 요청에 실패했습니다'

export const RENDER_LOG_MESSAGE = '화면을 그리지 못했습니다'
