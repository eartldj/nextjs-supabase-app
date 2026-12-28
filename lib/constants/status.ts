// 상태 값은 DB에 저장되는 값과 같은 영문 문자열로 둔다.
// 화면은 값을 직접 쓰지 않고 아래 라벨 맵으로만 한글 문구를 얻는다.

export const RESPONSE_STATUS = {
  // 응답 기록이 없는 상태. 모임 이벤트에서는 멤버 중 event_responses 행이 없으면 파생하고,
  // 단독 이벤트의 링크 참여자는 unanswered 행으로 저장한다 (PRD, docs/DATABASE.md 3.5절).
  UNANSWERED: 'unanswered',
  ATTENDING: 'attending',
  MAYBE: 'maybe',
  DECLINED: 'declined',
} as const

export type ResponseStatus =
  (typeof RESPONSE_STATUS)[keyof typeof RESPONSE_STATUS]

// event_responses 테이블에 저장되는 값. 단독 이벤트에 링크로 참여한 사람은
// 응답 전까지 unanswered 행으로 기록한다 (docs/DATABASE.md 3.5절)
export type StoredResponseStatus = ResponseStatus

// 사용자가 화면에서 직접 고르는 응답. unanswered는 고를 수 없다
export type SelectableResponseStatus = Exclude<
  ResponseStatus,
  typeof RESPONSE_STATUS.UNANSWERED
>

export const RESPONSE_STATUS_LABELS: Record<ResponseStatus, string> = {
  [RESPONSE_STATUS.UNANSWERED]: '미응답',
  [RESPONSE_STATUS.ATTENDING]: '참석',
  [RESPONSE_STATUS.MAYBE]: '미정',
  [RESPONSE_STATUS.DECLINED]: '불참',
}

export const EVENT_STATUS = {
  SCHEDULED: 'scheduled',
  CANCELLED: 'cancelled',
} as const

export type EventStatus = (typeof EVENT_STATUS)[keyof typeof EVENT_STATUS]

export const SETTLEMENT_TYPE = {
  GENERAL: 'general',
  CARPOOL: 'carpool',
} as const

export type SettlementType =
  (typeof SETTLEMENT_TYPE)[keyof typeof SETTLEMENT_TYPE]

export const SETTLEMENT_TYPE_LABELS: Record<SettlementType, string> = {
  [SETTLEMENT_TYPE.GENERAL]: '일반 정산',
  [SETTLEMENT_TYPE.CARPOOL]: '카풀비',
}

export const REMITTANCE_STATUS = {
  UNPAID: 'unpaid',
  SENT: 'sent',
  CONFIRMED: 'confirmed',
} as const

export type RemittanceStatus =
  (typeof REMITTANCE_STATUS)[keyof typeof REMITTANCE_STATUS]

export const REMITTANCE_STATUS_LABELS: Record<RemittanceStatus, string> = {
  [REMITTANCE_STATUS.UNPAID]: '미송금',
  [REMITTANCE_STATUS.SENT]: '송금했어요',
  [REMITTANCE_STATUS.CONFIRMED]: '확인',
}

// 사용자 계정 상태. 정지된 계정은 서비스 로그인이 막힌다 (관리자가 정지·해제, 본인은 변경 불가).
export const USER_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
} as const

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS]

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  [USER_STATUS.ACTIVE]: '정상',
  [USER_STATUS.SUSPENDED]: '정지',
}

// 화면 표시와 관리자 집계에 쓰는 이벤트 단계. 예정이면서 시작 시각이 지난 이벤트는 종료로 본다.
export const EVENT_PHASE = {
  UPCOMING: 'upcoming',
  PAST: 'past',
  CANCELLED: 'cancelled',
} as const

export type EventPhase = (typeof EVENT_PHASE)[keyof typeof EVENT_PHASE]

export const EVENT_PHASE_LABELS: Record<EventPhase, string> = {
  [EVENT_PHASE.UPCOMING]: '예정',
  [EVENT_PHASE.PAST]: '종료',
  [EVENT_PHASE.CANCELLED]: '취소됨',
}
