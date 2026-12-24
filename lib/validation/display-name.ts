import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/constants/limits'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'

// 표시 이름 검증. 글자 수는 코드 포인트 기준으로 센다 (이모지 등 서로게이트 쌍을 한 글자로 본다).
// 오류가 없으면 null을 돌려준다.
export function validateDisplayName(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed.length === 0) return SETTINGS_MESSAGES.DISPLAY_NAME_EMPTY
  if ([...trimmed].length > DISPLAY_NAME_MAX_LENGTH) {
    return SETTINGS_MESSAGES.DISPLAY_NAME_TOO_LONG
  }
  return null
}
