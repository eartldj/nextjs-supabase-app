import {
  GROUP_DESCRIPTION_MAX_LENGTH,
  GROUP_NAME_MAX_LENGTH,
} from '@/lib/constants/limits'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'

export type GroupFormErrors = {
  name: string | null
  description: string | null
}

// 글자 수는 코드 포인트 기준으로 센다. 오류가 없으면 모든 항목이 null이다.
export function validateGroupForm(
  name: string,
  description: string,
): GroupFormErrors {
  const trimmedName = name.trim()
  return {
    name: validateGroupName(trimmedName),
    description:
      [...description].length > GROUP_DESCRIPTION_MAX_LENGTH
        ? GROUP_MESSAGES.NEW_DESCRIPTION_TOO_LONG
        : null,
  }
}

function validateGroupName(trimmedName: string): string | null {
  if (trimmedName.length === 0) return GROUP_MESSAGES.NEW_NAME_EMPTY
  if ([...trimmedName].length > GROUP_NAME_MAX_LENGTH) {
    return GROUP_MESSAGES.NEW_NAME_TOO_LONG
  }
  return null
}

export function hasGroupFormErrors(errors: GroupFormErrors): boolean {
  return errors.name !== null || errors.description !== null
}
