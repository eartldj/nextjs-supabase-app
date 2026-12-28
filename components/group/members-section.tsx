import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import type { GroupMemberView } from '@/lib/data/repository'

// 멤버 목록은 표시 이름만 보여 준다. 이메일은 이 화면 데이터에 포함되지 않는다.
export function MembersSection({ members }: { members: GroupMemberView[] }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <h2 className="text-sm font-semibold">
          {GROUP_MESSAGES.MEMBERS_TITLE} {members.length}
        </h2>
        <ul className="flex flex-col gap-2">
          {members.map((member) => (
            <li key={member.userId} className="flex items-center gap-2">
              <span className="truncate">{member.displayName}</span>
              {member.isOwner && (
                <Badge variant="outline">{GROUP_MESSAGES.OWNER_BADGE}</Badge>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
