'use client'

import { CopyButton } from '@/components/copy-button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventPath } from '@/lib/constants/routes'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'
import { buildUnpaidMessage, type UnpaidLine } from '@/lib/messages/kakao-text'

// 미송금 안내 문구. 계좌번호는 넣지 않고, 이벤트 링크로 확인하게 한다 (Task 027 규칙).
export function SettlementUnpaidCopy({
  eventId,
  eventTitle,
  lines,
}: {
  eventId: string
  eventTitle: string
  lines: UnpaidLine[]
}) {
  const eventUrl = useAbsoluteUrl(buildEventPath(eventId))
  return (
    <CopyButton
      text={buildUnpaidMessage(eventTitle, eventUrl, lines)}
      label={EVENT_MESSAGES.SETTLEMENT_UNPAID_COPY}
    />
  )
}
