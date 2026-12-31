const ALLOWED_PROTOCOLS = ['http:', 'https:']
const INVALID_SITE_URL_MESSAGE =
  'NEXT_PUBLIC_SITE_URL이 http(s) 주소가 아니어서 무시합니다'

// 경로나 끝 슬래시가 붙어 있어도 링크가 어긋나지 않게 origin만 남긴다
export function toSiteOrigin(value: string | undefined): string {
  if (!value) return ''
  const url = URL.canParse(value) ? new URL(value) : null
  if (url && ALLOWED_PROTOCOLS.includes(url.protocol)) return url.origin
  console.error(INVALID_SITE_URL_MESSAGE)
  return ''
}

// 운영 배포에만 설정하는 기준 주소. 비어 있으면 접속 중인 주소를 쓴다.
export const SITE_URL = toSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL)

export function resolveBaseOrigin(currentOrigin: string): string {
  return SITE_URL || currentOrigin
}
