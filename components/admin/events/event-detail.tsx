import { DetailList, type DetailItem } from '@/components/admin/detail-list'
import { PhaseBadge } from '@/components/admin/admin-badges'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { AdminEventRow } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

function capacityText(row: AdminEventRow): string {
  if (row.capacity === null) return ADMIN_MESSAGES.DETAIL_CAPACITY_UNLIMITED
  return `${row.attendingCount} / ${row.capacity}`
}

function eventItems(row: AdminEventRow): DetailItem[] {
  return [
    {
      label: ADMIN_MESSAGES.COL_DATE,
      value: formatKoreanDateTime(row.startsAt),
    },
    {
      label: ADMIN_MESSAGES.DETAIL_GROUP,
      value: row.groupName ?? ADMIN_MESSAGES.DETAIL_SINGLE,
    },
    { label: ADMIN_MESSAGES.DETAIL_HOST, value: row.hostName },
    { label: ADMIN_MESSAGES.DETAIL_ATTENDING, value: capacityText(row) },
  ]
}

// 상세 창 내용. 장소, 초대 코드, 설명은 관리자 응답에 없으므로 여기에도 없다.
export function EventDetail({ row }: { row: AdminEventRow }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{row.title}</span>
        <PhaseBadge phase={row.phase} />
      </div>
      <DetailList items={eventItems(row)} />
    </div>
  )
}
