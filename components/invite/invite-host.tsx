import { MemberRow } from '@/components/member-row'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'

type InviteHostProps = {
  name: string
  avatarUrl: string | null
}

export function InviteHost({ name, avatarUrl }: InviteHostProps) {
  return (
    <div className="border-t pt-4">
      <MemberRow
        name={name}
        role={INVITE_MESSAGES.HOST}
        avatarUrl={avatarUrl}
      />
    </div>
  )
}
