import {
  DISPLAY_LOCALE,
  DISPLAY_TIME_ZONE,
  DISPLAY_UTC_OFFSET,
} from '@/lib/constants/datetime'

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

// datetime-local 입력 값(YYYY-MM-DDTHH:mm)을 한국 시간 기준으로 만든다. 수정 폼에 기존 일시를 채울 때 쓴다.
const DATETIME_LOCAL_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: DISPLAY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function toDateTimeLocalValue(isoString: string): string {
  const parts = Object.fromEntries(
    DATETIME_LOCAL_PARTS.formatToParts(new Date(isoString)).map((part) => [
      part.type,
      part.value,
    ]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

const DATETIME_LOCAL_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

// datetime-local 값을 한국 시간으로 해석한 ISO 문자열. 형식이 다르거나 없는 날짜면 null
export function fromDateTimeLocalValue(value: string): string | null {
  if (!DATETIME_LOCAL_PATTERN.test(value)) return null
  const date = new Date(`${value}:00${DISPLAY_UTC_OFFSET}`)
  if (Number.isNaN(date.getTime())) return null
  // 2월 30일처럼 다음 달로 넘어가는 값은 되돌렸을 때 달라진다
  const iso = date.toISOString()
  return toDateTimeLocalValue(iso) === value ? iso : null
}

// 날짜만 보여 줄 때 쓴다 (예: 가입일). 시간대는 한국 시간으로 고정한다.
const KOREAN_DATE_FORMAT = new Intl.DateTimeFormat(DISPLAY_LOCALE, {
  timeZone: DISPLAY_TIME_ZONE,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export function formatKoreanDate(isoString: string): string {
  return KOREAN_DATE_FORMAT.format(new Date(isoString))
}
