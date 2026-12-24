// 로그인 후 기본 이동 경로. 경로 문자열을 여러 파일에 흩뜨리지 않도록 한 곳에서 관리한다.
export const HOME_PATH = '/home'
export const SETTINGS_PATH = '/settings'
export const GROUP_NEW_PATH = '/groups/new'
export const EVENT_NEW_PATH = '/events/new'

export const LANDING_PATH = '/'
export const AUTH_LOGIN_PATH = '/auth/login'
export const AUTH_SIGN_UP_PATH = '/auth/sign-up'
export const AUTH_VERIFY_PATH = '/auth/verify'
export const AUTH_FORGOT_PASSWORD_PATH = '/auth/forgot-password'
export const AUTH_UPDATE_PASSWORD_PATH = '/auth/update-password'
const INVITE_PATH_PREFIX = '/invite/'

// 초대 링크 경로. 코드는 URL에 들어가므로 인코딩한다.
export function buildInvitePath(inviteCode: string): string {
  return `${INVITE_PATH_PREFIX}${encodeURIComponent(inviteCode)}`
}

// 이벤트 상세 경로. 이벤트 id는 URL에 들어가므로 인코딩한다.
export function buildEventPath(eventId: string): string {
  return `/events/${encodeURIComponent(eventId)}`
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
