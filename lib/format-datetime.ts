import { DISPLAY_LOCALE, DISPLAY_TIME_ZONE } from '@/lib/constants/datetime'

// 서버와 브라우저가 같은 결과를 내도록 시간대와 로케일을 고정한다 (hydration 불일치 방지).
const KOREAN_DATETIME_FORMAT = new Intl.DateTimeFormat(DISPLAY_LOCALE, {
  timeZone: DISPLAY_TIME_ZONE,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatKoreanDateTime(isoString: string): string {
  return KOREAN_DATETIME_FORMAT.format(new Date(isoString))
}
