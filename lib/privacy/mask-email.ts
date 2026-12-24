// 이메일 마스킹. 앞 두 글자만 보이고 나머지는 *로 가린다. 도메인은 그대로 둔다.
// 관리자 화면처럼 이메일을 보여 줘야 하는 곳에서만 쓰고, 원문은 화면 응답에 넣지 않는다.
const VISIBLE_LOCAL_CHARS = 2
const MASK_CHAR = '*'
const MASK_LENGTH = 3

export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@')
  if (at <= 0) return MASK_CHAR.repeat(MASK_LENGTH)
  const local = email.slice(0, at)
  const domain = email.slice(at)
  const visible = local.slice(0, VISIBLE_LOCAL_CHARS)
  return `${visible}${MASK_CHAR.repeat(MASK_LENGTH)}${domain}`
}
