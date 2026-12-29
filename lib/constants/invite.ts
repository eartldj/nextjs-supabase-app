// 초대 링크의 종류. 코드 형식과 DB 미리보기 함수의 kind 값이 이 값을 따른다.
export const INVITE_KIND = {
  EVENT: 'event',
  GROUP: 'group',
} as const

export type InviteKind = (typeof INVITE_KIND)[keyof typeof INVITE_KIND]

// 모임과 이벤트가 같은 형식을 쓴다: 0/O, 1/I를 뺀 8자리, 겹치면 10자리.
// 형식이 다르면 DB를 부르지 않고 거절한다
export const INVITE_CODE_PATTERN = /^[2-9A-HJ-NP-Z]{8}([2-9A-HJ-NP-Z]{2})?$/
export const INVITE_LOG_MESSAGES = {
  FETCH_KIND: '[invite] 초대 종류 조회 실패',
} as const
