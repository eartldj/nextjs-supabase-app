import { Calendar, MapPin, Users, type LucideIcon } from 'lucide-react'

import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import type { InvitePreview } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function DetailRow({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <Icon
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
      />
      <span className="min-w-0 break-words">{text}</span>
    </li>
  )
}

function InviteFacts({ preview }: { preview: InvitePreview }) {
  const { detail } = preview
  const location = preview.kind === 'event' ? preview.detail?.location : null
  if (preview.kind === 'group' && !detail) return null
  return (
    <ul className="flex flex-col gap-3 text-sm">
      {preview.kind === 'event' && (
        <DetailRow
          icon={Calendar}
          text={formatKoreanDateTime(preview.startsAt)}
        />
      )}
      {location && <DetailRow icon={MapPin} text={location} />}
      {detail && (
        <DetailRow
          icon={Users}
          text={INVITE_MESSAGES.participants(
            preview.kind,
            detail.participantCount,
          )}
        />
      )}
    </ul>
  )
}

// 이름·소개·일시·장소·인원. 비로그인 응답에는 detail이 없어 허용된 정보만 그려진다.
export function InviteDetails({ preview }: { preview: InvitePreview }) {
  const title =
    preview.kind === 'event' ? preview.title : (preview.detail?.name ?? null)
  const description = preview.detail?.description
  return (
    <div className="flex flex-col gap-4">
      {title ? (
        <h2 className="break-words text-xl font-semibold">{title}</h2>
      ) : (
        <p className="text-sm text-muted-foreground">
          {INVITE_MESSAGES.GROUP_BODY}
        </p>
      )}
      {description && (
        <p className="whitespace-pre-line break-words text-muted-foreground">
          {description}
        </p>
      )}
      <InviteFacts preview={preview} />
    </div>
  )
}
