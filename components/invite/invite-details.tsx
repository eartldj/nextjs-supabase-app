import { Calendar } from 'lucide-react'

import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import type { InvitePreview } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

// 이벤트는 제목과 일시만, 모임은 안내 문구만 보여 준다 (PRD 초대 미리보기).
export function InviteDetails({ preview }: { preview: InvitePreview }) {
  if (preview.kind === 'group') {
    return (
      <p className="text-center text-sm text-muted-foreground">
        {INVITE_MESSAGES.GROUP_BODY}
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <h2 className="break-words text-xl font-semibold">{preview.title}</h2>
      <p className="flex items-center gap-3 text-sm">
        <Calendar aria-hidden className="size-4 text-muted-foreground" />
        {formatKoreanDateTime(preview.startsAt)}
      </p>
    </div>
  )
}
