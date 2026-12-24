import Link from 'next/link'

import { Avatar } from '@/components/admin/admin-media'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { ADMIN_USERS_PATH } from '@/lib/constants/routes'
import type { AdminUserRow } from '@/lib/data/repository'
import { formatKoreanDate } from '@/lib/format-datetime'

function RecentUserItem({ user }: { user: AdminUserRow }) {
  return (
    <li className="flex items-center gap-3">
      <Avatar src={user.avatarUrl} name={user.displayName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{user.displayName}</span>
        <span className="truncate text-xs text-muted-foreground">
          {user.maskedEmail}
        </span>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {formatKoreanDate(user.createdAt)}
      </span>
    </li>
  )
}

function RecentUserList({ users }: { users: AdminUserRow[] }) {
  if (users.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {ADMIN_MESSAGES.EMPTY_USERS}
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-4">
      {users.map((user) => (
        <RecentUserItem key={user.id} user={user} />
      ))}
    </ul>
  )
}

// 최근 가입 사용자 3명. 이메일은 마스킹된 값만 내려온다.
export function RecentUsersCard({ users }: { users: AdminUserRow[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">
          {ADMIN_MESSAGES.RECENT_USERS_TITLE}
        </CardTitle>
        <Link
          href={ADMIN_USERS_PATH}
          className="text-sm underline-offset-4 hover:underline"
        >
          {ADMIN_MESSAGES.SEE_ALL}
        </Link>
      </CardHeader>
      <CardContent>
        <RecentUserList users={users} />
      </CardContent>
    </Card>
  )
}
