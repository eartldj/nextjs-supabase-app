import {
  EVENT_CAPACITY_MAX,
  EVENT_CAPACITY_MIN,
  EVENT_DESCRIPTION_MAX_LENGTH,
  EVENT_LOCATION_MAX_LENGTH,
  EVENT_TITLE_MAX_LENGTH,
} from '@/lib/constants/limits'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

export type EventFormInput = {
  title: string
  startsAt: string
  location: string
  description: string
  capacity: string
}

export type EventFormErrors = Partial<Record<keyof EventFormInput, string>>

function checkLength(
  value: string,
  max: number,
  message: string,
): string | undefined {
  return [...value].length > max ? message : undefined
}

function checkRequired(value: string, message: string): string | undefined {
  return value.trim().length === 0 ? message : undefined
}

// 정원은 비워 두면 제한 없음이고, 값이 있으면 정수 범위 안이어야 한다.
function checkCapacity(value: string): string | undefined {
  if (value.trim() === '') return undefined
  const num = Number(value)
  const isInteger = Number.isInteger(num)
  return isInteger && num >= EVENT_CAPACITY_MIN && num <= EVENT_CAPACITY_MAX
    ? undefined
    : EVENT_MESSAGES.FORM_CAPACITY_RANGE
}

// 오류가 있는 항목만 키를 가진 객체를 돌려준다. 비어 있으면 저장 가능.
export function validateEventForm(input: EventFormInput): EventFormErrors {
  const entries = {
    title:
      checkRequired(input.title, EVENT_MESSAGES.FORM_TITLE_REQUIRED) ??
      checkLength(
        input.title.trim(),
        EVENT_TITLE_MAX_LENGTH,
        EVENT_MESSAGES.FORM_TITLE_TOO_LONG,
      ),
    startsAt: checkRequired(
      input.startsAt,
      EVENT_MESSAGES.FORM_STARTS_AT_REQUIRED,
    ),
    location: checkLength(
      input.location,
      EVENT_LOCATION_MAX_LENGTH,
      EVENT_MESSAGES.FORM_LOCATION_TOO_LONG,
    ),
    description: checkLength(
      input.description,
      EVENT_DESCRIPTION_MAX_LENGTH,
      EVENT_MESSAGES.FORM_DESCRIPTION_TOO_LONG,
    ),
    capacity: checkCapacity(input.capacity),
  }
  return Object.fromEntries(
    Object.entries(entries).filter(([, message]) => message !== undefined),
  ) as EventFormErrors
}
