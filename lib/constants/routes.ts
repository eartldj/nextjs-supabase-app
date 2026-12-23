// 로그인 후 기본 이동 경로. 경로 문자열을 여러 파일에 흩뜨리지 않도록 한 곳에서 관리한다.
export const HOME_PATH = '/home'
export const SETTINGS_PATH = '/settings'
export const GROUP_NEW_PATH = '/groups/new'
export const EVENT_NEW_PATH = '/events/new'

// 비로그인 접근을 허용하는 경로 접두사. '/'는 정확히 일치할 때만 허용하므로 여기 두지 않는다.
// 새 공개 경로를 추가하면 이 목록도 함께 고친다 (proxy 리다이렉트 예외).
export const PUBLIC_PATH_PREFIXES: readonly string[] = [
  '/auth',
  '/login',
  '/invite/',
]
