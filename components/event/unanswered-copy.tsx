'use client'

import { CopyButton } from '@/components/copy-button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'
import { buildUnansweredMessage } from '@/lib/messages/kakao-text'

// 미응답 안내 문구. 이름과 링크만 담고, 이메일이나 계좌는 넣지 않는다.
export function UnansweredCopy({
  eventId,
  eventTitle,
  names,
}: {
  eventId: string
  eventTitle: string
  names: string[]
}) {
  const eventUrl = useAbsoluteUrl(buildEventPath(eventId))
  return (
    <CopyButton
      text={buildUnansweredMessage(eventTitle, eventUrl, names)}
      label={EVENT_MESSAGES.UNANSWERED_COPY}
    />
  )
}
