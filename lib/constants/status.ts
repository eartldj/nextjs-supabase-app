// 상태 값은 DB에 저장되는 값과 같은 영문 문자열로 둔다.
// 화면은 값을 직접 쓰지 않고 아래 라벨 맵으로만 한글 문구를 얻는다.

export const RESPONSE_STATUS = {
  // 응답 기록이 없는 상태. DB에 저장하지 않고, 모임 멤버 중 event_responses 행이 없으면 파생한다 (PRD).
  UNANSWERED: 'unanswered',
  ATTENDING: 'attending',
  MAYBE: 'maybe',
  DECLINED: 'declined',
} as const

export type ResponseStatus =
  (typeof RESPONSE_STATUS)[keyof typeof RESPONSE_STATUS]

// event_responses 테이블에 실제로 저장되는 값 (미응답은 저장하지 않음)
export type StoredResponseStatus = Exclude<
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

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  [EVENT_STATUS.SCHEDULED]: '예정',
  [EVENT_STATUS.CANCELLED]: '취소됨',
}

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
