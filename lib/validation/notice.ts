import { NOTICE_MAX_LENGTH } from '@/lib/constants/limits'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

// 공지 본문 검증. 공백만 있는 내용은 빈 값으로 본다. 오류가 없으면 null이다.
export function validateNoticeContent(content: string): string | null {
  if (content.trim().length === 0) return EVENT_MESSAGES.NOTICE_CONTENT_EMPTY
  if ([...content].length > NOTICE_MAX_LENGTH)
    return EVENT_MESSAGES.NOTICE_CONTENT_TOO_LONG
  return null
}
