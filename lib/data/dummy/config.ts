// 개발용 더미 전환 설정. 운영 빌드에서는 isDevDummyEnabled()가 false라서 쿠키를 읽지 않는다.
// 개발에서도 더미 역할을 직접 고르지 않으면 실제 세션과 DB를 쓴다 (쓰기는 항상 실제 DB라서 읽기도 맞춘다).
import { DUMMY_ID } from './seed'

export const DUMMY_VIEWER = {
  HOST: 'host',
  ATTENDEE: 'attendee',
  GUEST: 'guest',
  ADMIN: 'admin',
  // 더미 대신 실제 로그인 세션과 DB를 쓴다. 쿠키가 없을 때의 기본값이다
  REAL: 'real',
} as const

export type DummyViewerKey = (typeof DUMMY_VIEWER)[keyof typeof DUMMY_VIEWER]

export const DUMMY_VIEWER_LABELS: Record<DummyViewerKey, string> = {
  [DUMMY_VIEWER.HOST]: '주최자',
  [DUMMY_VIEWER.ATTENDEE]: '참여자',
  [DUMMY_VIEWER.GUEST]: '미가입자',
  [DUMMY_VIEWER.ADMIN]: '관리자',
  [DUMMY_VIEWER.REAL]: '실제 로그인',
}

// 미가입자는 로그인한 사용자가 없으므로 null
export const DUMMY_VIEWER_ID: Record<DummyViewerKey, string | null> = {
  [DUMMY_VIEWER.HOST]: DUMMY_ID.USER_HOST,
  [DUMMY_VIEWER.ATTENDEE]: DUMMY_ID.USER_ATTENDEE,
  [DUMMY_VIEWER.GUEST]: null,
  [DUMMY_VIEWER.ADMIN]: DUMMY_ID.USER_ADMIN,
  [DUMMY_VIEWER.REAL]: null,
}

export const DUMMY_SCENARIO = {
  DEFAULT: 'default',
  FULL: 'full',
  CARPOOL_FULL: 'carpool-full',
  UNPAID: 'unpaid',
  UNANSWERED: 'unanswered',
  CANCELLED: 'cancelled',
  EMPTY: 'empty',
} as const

export type DummyScenarioKey =
  (typeof DUMMY_SCENARIO)[keyof typeof DUMMY_SCENARIO]

export const DUMMY_SCENARIO_LABELS: Record<DummyScenarioKey, string> = {
  [DUMMY_SCENARIO.DEFAULT]: '기본',
  [DUMMY_SCENARIO.FULL]: '정원 마감',
  [DUMMY_SCENARIO.CARPOOL_FULL]: '카풀 만석',
  [DUMMY_SCENARIO.UNPAID]: '미송금',
  [DUMMY_SCENARIO.UNANSWERED]: '미응답',
  [DUMMY_SCENARIO.CANCELLED]: '취소된 이벤트',
  [DUMMY_SCENARIO.EMPTY]: '빈 목록',
}

export const DUMMY_COOKIE = {
  VIEWER: 'dummy-viewer',
  SCENARIO: 'dummy-scenario',
} as const

export const DEV_SWITCH_LABELS = {
  TITLE: '개발용 더미 전환',
  VIEWER: '역할',
  SCENARIO: '시나리오',
} as const

export function isDevDummyEnabled(): boolean {
  return process.env.NODE_ENV !== 'production'
}

// 쿠키 값은 허용 목록으로만 받는다. 알 수 없는 값은 기본값으로 대체한다.
export function resolveViewerKey(value: string | undefined): DummyViewerKey {
  const known = Object.values(DUMMY_VIEWER) as string[]
  return value !== undefined && known.includes(value)
    ? (value as DummyViewerKey)
    : DUMMY_VIEWER.REAL
}

export function resolveScenarioKey(
  value: string | undefined,
): DummyScenarioKey {
  const known = Object.values(DUMMY_SCENARIO) as string[]
  return value !== undefined && known.includes(value)
    ? (value as DummyScenarioKey)
    : DUMMY_SCENARIO.DEFAULT
}
