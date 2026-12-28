import { ProfileAvatar } from '@/components/profile-avatar'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'

type InviteHostProps = {
  name: string
  avatarUrl: string | null
}

export function InviteHost({ name, avatarUrl }: InviteHostProps) {
  return (
    <div className="flex items-center gap-3 border-t pt-4">
      <ProfileAvatar src={avatarUrl} name={name} size="sm" />
      <div className="min-w-0">
        <p className="break-words text-sm font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">{INVITE_MESSAGES.HOST}</p>
      </div>
    </div>
  )
}
