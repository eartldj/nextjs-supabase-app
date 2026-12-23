// 이벤트 상세 탭 키. 주소의 ?tab= 값과 일치한다.
export const EVENT_TAB_KEYS = {
  NOTICES: 'notices',
  ATTENDANCE: 'attendance',
  CARPOOL: 'carpool',
  SETTLEMENT: 'settlement',
} as const

export type EventTabKey = (typeof EVENT_TAB_KEYS)[keyof typeof EVENT_TAB_KEYS]

export const DEFAULT_EVENT_TAB: EventTabKey = EVENT_TAB_KEYS.NOTICES

export const EVENT_TABS: readonly { key: EventTabKey; label: string }[] = [
  { key: EVENT_TAB_KEYS.NOTICES, label: '공지' },
  { key: EVENT_TAB_KEYS.ATTENDANCE, label: '참석' },
  { key: EVENT_TAB_KEYS.CARPOOL, label: '카풀' },
  { key: EVENT_TAB_KEYS.SETTLEMENT, label: '정산' },
]

const EVENT_TAB_KEY_VALUES: readonly string[] = Object.values(EVENT_TAB_KEYS)

// ?tab= 값을 허용 목록으로 검증한다. 허용되지 않은 값은 기본 탭으로 대체한다.
export function resolveEventTab(
  value: string | string[] | undefined,
): EventTabKey {
  if (typeof value === 'string' && EVENT_TAB_KEY_VALUES.includes(value)) {
    return value as EventTabKey
  }
  return DEFAULT_EVENT_TAB
}
