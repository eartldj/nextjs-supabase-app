import { Calendar, Users } from 'lucide-react'

import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import type { GroupInviteDetail, InvitePreview } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function GroupDetails({ detail }: { detail: GroupInviteDetail }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="break-words text-xl font-semibold">{detail.name}</h2>
      {detail.description && (
        <p className="whitespace-pre-line break-words text-muted-foreground">
          {detail.description}
        </p>
      )}
      <p className="flex items-center gap-3 text-sm">
        <Users aria-hidden className="size-4 text-muted-foreground" />
        {INVITE_MESSAGES.memberCount(detail.memberCount)}
      </p>
    </div>
  )
}

// 모임은 이름·소개·인원을, 이벤트는 제목과 일시만 보여 준다 (PRD 초대 미리보기).
export function InviteDetails({ preview }: { preview: InvitePreview }) {
  if (preview.kind === 'group') {
    return preview.detail ? <GroupDetails detail={preview.detail} /> : null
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
