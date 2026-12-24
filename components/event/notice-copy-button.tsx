'use client'

import { CopyButton } from '@/components/copy-button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'
import {
  buildNoticeMessage,
  type NoticeMessageInput,
} from '@/lib/messages/kakao-text'

type NoticeCopyButtonProps = Omit<NoticeMessageInput, 'eventUrl'> & {
  eventId: string
}

// 공지 문구에는 이벤트 절대 주소를 넣어야 하므로 클라이언트에서 주소를 붙인다.
export function NoticeCopyButton({ eventId, ...input }: NoticeCopyButtonProps) {
  const eventUrl = useAbsoluteUrl(buildEventPath(eventId))
  const text = buildNoticeMessage({ ...input, eventUrl })
  return <CopyButton text={text} label={EVENT_MESSAGES.NOTICE_COPY} />
}
