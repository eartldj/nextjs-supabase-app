import { SquarePen } from 'lucide-react'
import Link from 'next/link'

import { EventCancelControl } from '@/components/event/event-cancel-control'
import { InviteShareButton } from '@/components/invite/invite-share-button'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { buildEventEditPath } from '@/lib/constants/routes'

// 주최자에게만 보이는 수정·공유·취소 버튼 줄. 시작한 이벤트는 취소할 수 없다.
export function EventActionBar({
  eventId,
  title,
  inviteCode,
  canCancel,
}: {
  eventId: string
  title: string
  // 코드를 읽지 못했으면 null이고 공유 버튼을 숨긴다
  inviteCode: string | null
  canCancel: boolean
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="flex-1">
        <Link href={buildEventEditPath(eventId)}>
          <SquarePen aria-hidden="true" />
          {EVENT_MESSAGES.EDIT}
        </Link>
      </Button>
      {inviteCode && (
        <InviteShareButton
          title={EVENT_MESSAGES.SHARE_TITLE}
          name={title}
          inviteCode={inviteCode}
        />
      )}
      {canCancel && <EventCancelControl eventId={eventId} />}
    </div>
  )
}
