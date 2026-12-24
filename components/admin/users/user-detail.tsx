import { UserStatusBadge } from '@/components/admin/admin-badges'
import { DetailList, type DetailItem } from '@/components/admin/detail-list'
import { Avatar } from '@/components/admin/admin-media'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { AdminUserRow } from '@/lib/data/repository'
import { formatKoreanDate } from '@/lib/format-datetime'

function userItems(row: AdminUserRow): DetailItem[] {
  return [
    { label: ADMIN_MESSAGES.COL_EMAIL, value: row.maskedEmail },
    {
      label: ADMIN_MESSAGES.COL_JOINED,
      value: formatKoreanDate(row.createdAt),
    },
    {
      label: ADMIN_MESSAGES.DETAIL_GROUPS_COUNT,
      value: String(row.groupCount),
    },
    {
      label: ADMIN_MESSAGES.DETAIL_EVENTS_COUNT,
      value: String(row.eventCount),
    },
  ]
}

// 상세 창 내용. 계좌, 초대 코드, 휴대폰 번호, 이메일 원문은 관리자 응답에 없으므로 여기에도 없다.
export function UserDetail({ row }: { row: AdminUserRow }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar src={row.avatarUrl} name={row.displayName} />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="truncate font-medium">{row.displayName}</span>
          <UserStatusBadge status={row.status} />
        </div>
      </div>
      <DetailList items={userItems(row)} />
    </div>
  )
}
