import { ProfileAvatar } from '@/components/profile-avatar'

type MemberRowProps = {
  name: string
  role: string
  avatarUrl?: string | null
}

// 원형 프로필 옆에 이름과 역할을 두 줄로 보여 준다. 사진이 없으면 이름 첫 글자가 나온다.
export function MemberRow({ name, role, avatarUrl = null }: MemberRowProps) {
  return (
    <div className="flex items-center gap-3">
      <ProfileAvatar src={avatarUrl} name={name} size="sm" />
      <div className="min-w-0">
        <p className="break-words text-sm font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">{role}</p>
      </div>
    </div>
  )
}
