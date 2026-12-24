import { HOME_PATH } from '@/lib/constants/routes'

// 로그인·가입 후 돌아갈 경로를 같은 사이트의 내부 경로로만 제한한다.
// 임시 검사: 외부 주소, '//', '/\' 형태만 막는다. 인코딩 우회와 제어 문자 차단은 Task 014에서 강화한다.
const PROTOCOL_RELATIVE_PREFIX = '//'
const BACKSLASH_PREFIX = '/\\'

export function toSafeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/')) return HOME_PATH
  if (value.startsWith(PROTOCOL_RELATIVE_PREFIX)) return HOME_PATH
  if (value.startsWith(BACKSLASH_PREFIX)) return HOME_PATH
  return value
}

// searchParams의 next 값은 같은 이름이 여러 번 오면 배열이 된다. 첫 값만 쓴다.
export function readNextParam(next: string | string[] | undefined): string {
  return toSafeNextPath(Array.isArray(next) ? next[0] : next)
}
