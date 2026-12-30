import type { EventTabKey } from '@/lib/constants/event-tabs'
import { INVITE_CODE_PATTERN } from '@/lib/constants/invite'

// 로그인 후 기본 이동 경로. 경로 문자열을 여러 파일에 흩뜨리지 않도록 한 곳에서 관리한다.
export const HOME_PATH = '/home'
export const SETTINGS_PATH = '/settings'
export const ADMIN_PATH = '/admin'
export const ADMIN_EVENTS_PATH = '/admin/events'
export const ADMIN_USERS_PATH = '/admin/users'
export const ADMIN_STATS_PATH = '/admin/stats'
export const GROUP_NEW_PATH = '/groups/new'
export const EVENT_NEW_PATH = '/events/new'

export const LANDING_PATH = '/'
export const AUTH_LOGIN_PATH = '/auth/login'
export const AUTH_SIGN_UP_PATH = '/auth/sign-up'
export const AUTH_VERIFY_PATH = '/auth/verify'
export const AUTH_SIGN_UP_SUCCESS_PATH = '/auth/sign-up-success'
export const AUTH_CONFIRM_PATH = '/auth/confirm'
export const AUTH_FORGOT_PASSWORD_PATH = '/auth/forgot-password'
export const AUTH_UPDATE_PASSWORD_PATH = '/auth/update-password'
const INVITE_PATH_PREFIX = '/invite/'

// 초대 링크 경로. 코드는 URL에 들어가므로 인코딩한다.
export function buildInvitePath(inviteCode: string): string {
  return `${INVITE_PATH_PREFIX}${encodeURIComponent(inviteCode)}`
}

// 초대 경로에서 코드를 꺼낸다. 초대 경로가 아니거나 코드 형식이 다르면 null.
export function parseInviteCode(path: string): string | null {
  if (!path.startsWith(INVITE_PATH_PREFIX)) return null
  const code = path.slice(INVITE_PATH_PREFIX.length)
  return INVITE_CODE_PATTERN.test(code) ? code : null
}

// 로그인 화면에 왜 보냈는지 알리는 값. 안내 문구만 바꾸며 권한에는 쓰지 않는다.
export const LOGIN_REASON_PARAM = 'reason'
export const LOGIN_REASON_OWNER = 'owner'
export const LOGIN_REASON_SUSPENDED = 'suspended'
export const SUSPENDED_LOGIN_HREF = `${AUTH_LOGIN_PATH}?${LOGIN_REASON_PARAM}=${LOGIN_REASON_SUSPENDED}`

// 모임 주최자가 자기 초대 링크에서 참여를 누르면 다른 계정으로 로그인하도록 보낸다.
export function buildOwnerLoginHref(inviteCode: string): string {
  const href = buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(inviteCode))
  return `${href}&${LOGIN_REASON_PARAM}=${LOGIN_REASON_OWNER}`
}

// 이벤트 상세 경로. 이벤트 id는 URL에 들어가므로 인코딩한다.
export function buildEventPath(eventId: string): string {
  return `/events/${encodeURIComponent(eventId)}`
}

// 이벤트 상세의 특정 탭 경로 (예: 내 홈의 송금 할 일은 정산 탭으로 보낸다)
export function buildEventTabPath(eventId: string, tab: EventTabKey): string {
  return `${buildEventPath(eventId)}?tab=${tab}`
}

// 모임 상세 경로. 모임 id는 URL에 들어가므로 인코딩한다.
export function buildGroupPath(groupId: string): string {
  return `/groups/${encodeURIComponent(groupId)}`
}

export function buildGroupEditPath(groupId: string): string {
  return `${buildGroupPath(groupId)}/edit`
}

// 모임 이벤트를 만들 때 모임을 미리 정해 두는 경로 (주최자가 모임 상세에서 이동)
export function buildEventNewPath(groupId: string): string {
  return `${EVENT_NEW_PATH}?groupId=${encodeURIComponent(groupId)}`
}

// 이벤트 수정 경로
export function buildEventEditPath(eventId: string): string {
  return `${buildEventPath(eventId)}/edit`
}

// 로그인·가입 화면으로 보내며 돌아올 경로를 붙인다.
// Task 013에서 복귀 경로는 URL 대신 httpOnly 쿠키로 옮기므로, 이 함수만 고치면 된다.
export function buildAuthHref(authPath: string, nextPath?: string): string {
  if (!nextPath) return authPath
  return `${authPath}?next=${encodeURIComponent(nextPath)}`
}

// 비로그인 접근을 허용하는 경로 접두사. '/'는 정확히 일치할 때만 허용하므로 여기 두지 않는다.
// 새 공개 경로를 추가하면 이 목록도 함께 고친다 (proxy 리다이렉트 예외).
export const PUBLIC_PATH_PREFIXES: readonly string[] = [
  '/auth',
  '/login',
  '/invite/',
]
