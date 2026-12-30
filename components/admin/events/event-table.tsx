import { Button } from '@/components/ui/button'
import { PhaseBadge } from '@/components/admin/admin-badges'
import { EventThumb } from '@/components/admin/admin-media'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { EVENT_PHASE } from '@/lib/constants/status'
import type { AdminEventRow } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

type RowHandlers = {
  onDetail: (row: AdminEventRow) => void
  onCancel: (row: AdminEventRow) => void
  onRestore: (row: AdminEventRow) => void
  isPending: boolean
}

const HEAD_CELLS = [
  ADMIN_MESSAGES.COL_TITLE,
  ADMIN_MESSAGES.COL_DATE,
  ADMIN_MESSAGES.COL_HOST,
  ADMIN_MESSAGES.COL_STATUS,
  ADMIN_MESSAGES.COL_ACTIONS,
]

function CancelButton({
  row,
  onCancel,
  isPending,
}: Pick<RowHandlers, 'onCancel' | 'isPending'> & { row: AdminEventRow }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="destructive"
      disabled={!row.canCancel || isPending}
      title={row.canCancel ? undefined : ADMIN_MESSAGES.NO_ACTION_REASON_ENDED}
      onClick={() => onCancel(row)}
    >
      {ADMIN_MESSAGES.CANCEL_EVENT}
    </Button>
  )
}

function RestoreButton({
  row,
  onRestore,
  isPending,
}: Pick<RowHandlers, 'onRestore' | 'isPending'> & { row: AdminEventRow }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      disabled={!row.canRestore || isPending}
      title={
        row.canRestore ? undefined : ADMIN_MESSAGES.NO_ACTION_REASON_STARTED
      }
      onClick={() => onRestore(row)}
    >
      {ADMIN_MESSAGES.RESTORE_EVENT}
    </Button>
  )
}

function EventActions({
  row,
  onDetail,
  ...handlers
}: RowHandlers & { row: AdminEventRow }) {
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
      {row.phase === EVENT_PHASE.CANCELLED ? (
        <RestoreButton row={row} {...handlers} />
      ) : (
        <CancelButton row={row} {...handlers} />
      )}
    </div>
  )
}

function EventRow({ row, ...handlers }: RowHandlers & { row: AdminEventRow }) {
  return (
    <tr className="border-t align-middle">
      <td className="p-3">
        <div className="flex items-center gap-3">
          <EventThumb src={row.imageUrl} title={row.title} />
          <span className="font-medium">{row.title}</span>
        </div>
      </td>
      <td className="whitespace-nowrap p-3 text-muted-foreground">
        {formatKoreanDateTime(row.startsAt)}
      </td>
      <td className="whitespace-nowrap p-3">{row.hostName}</td>
      <td className="p-3">
        <PhaseBadge phase={row.phase} />
      </td>
      <td className="p-3">
        <EventActions row={row} {...handlers} />
      </td>
    </tr>
  )
}

function EventTableHead() {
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

// 표는 가로로 스크롤할 수 있게 감싸서, 좁은 화면에서도 페이지 전체가 넘치지 않게 한다.
export function EventTable({
  rows,
  ...handlers
}: { rows: AdminEventRow[] } & RowHandlers) {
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
        <EventTableHead />
        <tbody>
          {rows.map((row) => (
            <EventRow key={row.id} row={row} {...handlers} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
