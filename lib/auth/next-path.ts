import { HOME_PATH } from '@/lib/constants/routes'

// 로그인·가입 후 돌아갈 경로를 같은 사이트의 내부 경로로만 제한한다.
// 브라우저는 URL의 탭·줄바꿈을 지우고 '\'를 '/'로 읽어 외부 주소가 될 수 있으므로 먼저 거부한다.
const UNSAFE_CHARACTERS = /[\p{Cc}\\]/u
// 상대 경로를 해석해 보는 기준 주소. 실제로 요청하지 않는다
const BASE_ORIGIN = 'https://internal.invalid'

export function toSafeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/')) return HOME_PATH
  if (UNSAFE_CHARACTERS.test(value)) return HOME_PATH
  if (new URL(value, BASE_ORIGIN).origin !== BASE_ORIGIN) return HOME_PATH
  return value
}

// searchParams의 next 값은 같은 이름이 여러 번 오면 배열이 된다. 첫 값만 쓴다.
export function readNextParam(next: string | string[] | undefined): string {
  return toSafeNextPath(Array.isArray(next) ? next[0] : next)
}
