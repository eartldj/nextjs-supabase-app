import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/admin/admin-media'
import { UserStatusBadge } from '@/components/admin/admin-badges'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { USER_STATUS } from '@/lib/constants/status'
import type { AdminUserRow } from '@/lib/data/repository'
import { formatKoreanDate } from '@/lib/format-datetime'

type RowHandlers = {
  onDetail: (row: AdminUserRow) => void
  onToggle: (row: AdminUserRow) => void
  isPending: boolean
}

const HEAD_CELLS = [
  ADMIN_MESSAGES.COL_NAME,
  ADMIN_MESSAGES.COL_EMAIL,
  ADMIN_MESSAGES.COL_JOINED,
  ADMIN_MESSAGES.COL_STATUS,
  ADMIN_MESSAGES.COL_ACTIONS,
]

// 정지·해제 버튼이 막히는 이유는 title로 알려 준다.
function blockedReason(row: AdminUserRow): string | undefined {
  if (row.isSelf) return ADMIN_MESSAGES.NO_ACTION_REASON_SELF
  if (!row.canSuspend) return ADMIN_MESSAGES.NO_ACTION_REASON_ADMIN
  return undefined
}

function ToggleButton({
  row,
  onToggle,
  isPending,
}: { row: AdminUserRow } & Omit<RowHandlers, 'onDetail'>) {
  const isSuspended = row.status === USER_STATUS.SUSPENDED
  const reason = blockedReason(row)
  return (
    <Button
      type="button"
      size="sm"
      variant={isSuspended ? 'outline' : 'destructive'}
      disabled={reason !== undefined || isPending}
      title={reason}
      onClick={() => onToggle(row)}
    >
      {isSuspended ? ADMIN_MESSAGES.RESUME_USER : ADMIN_MESSAGES.SUSPEND_USER}
    </Button>
  )
}

function UserActions({
  row,
  onDetail,
  ...handlers
}: { row: AdminUserRow } & RowHandlers) {
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onDetail(row)}
      >
        {ADMIN_MESSAGES.DETAIL}
      </Button>
      <ToggleButton row={row} {...handlers} />
    </div>
  )
}

function UserRowView({
  row,
  ...handlers
}: { row: AdminUserRow } & RowHandlers) {
  return (
    <tr className="border-t align-middle">
      <td className="p-3">
        <div className="flex items-center gap-3">
          <Avatar src={row.avatarUrl} name={row.displayName} />
          <span className="font-medium">{row.displayName}</span>
        </div>
      </td>
      <td className="whitespace-nowrap p-3 text-muted-foreground">
        {row.maskedEmail}
      </td>
      <td className="whitespace-nowrap p-3 text-muted-foreground">
        {formatKoreanDate(row.createdAt)}
      </td>
      <td className="p-3">
        <UserStatusBadge status={row.status} />
      </td>
      <td className="p-3">
        <UserActions row={row} {...handlers} />
      </td>
    </tr>
  )
}

function UserTableHead() {
  return (
    <thead className="bg-muted/50 text-left text-muted-foreground">
      <tr>
        {HEAD_CELLS.map((cell) => (
          <th key={cell} scope="col" className="p-3 font-medium">
            {cell}
          </th>
        ))}
      </tr>
    </thead>
  )
}

// 표는 가로로 스크롤할 수 있게 감싸서 좁은 화면에서도 페이지 전체가 넘치지 않게 한다.
export function UserTable({
  rows,
  ...handlers
}: { rows: AdminUserRow[] } & RowHandlers) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {ADMIN_MESSAGES.EMPTY_FILTERED}
      </p>
    )
  }
  return (
    <div className="overflow-x-auto rounded-md border bg-background">
      <table className="w-full min-w-[640px] text-sm">
        <UserTableHead />
        <tbody>
          {rows.map((row) => (
            <UserRowView key={row.id} row={row} {...handlers} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
