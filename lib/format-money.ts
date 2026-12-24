import { DISPLAY_LOCALE } from '@/lib/constants/datetime'

// 원 단위 금액을 "10,000원" 형식으로 바꾼다. 로케일을 고정해 서버와 브라우저 결과를 맞춘다.
const WON_NUMBER_FORMAT = new Intl.NumberFormat(DISPLAY_LOCALE)
const WON_SUFFIX = '원'

export function formatWon(amount: number): string {
  return `${WON_NUMBER_FORMAT.format(amount)}${WON_SUFFIX}`
}
