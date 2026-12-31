// DB 오류의 details에는 저장하려던 행의 값(이메일 등)이 담길 수 있어 코드와 message만 남긴다
export function toLogReason(error: unknown): string {
  const { code, message } = (error ?? {}) as {
    code?: unknown
    message?: unknown
  }
  return [code, message].filter(Boolean).join(' ')
}
