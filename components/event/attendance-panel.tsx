import { User, Users } from 'lucide-react'

import { AccessDenied } from '@/components/access-denied'
import { UnansweredCopy } from '@/components/event/unanswered-copy'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  EVENT_STATUS,
  RESPONSE_STATUS,
  RESPONSE_STATUS_LABELS,
  type ResponseStatus,
} from '@/lib/constants/status'
import type { DataRepository, ResponseRow } from '@/lib/data/repository'

type AttendancePanelProps = {
  eventId: string
  viewerId: string | null
  repository: DataRepository
}

const STATUS_ORDER: ResponseStatus[] = [
  RESPONSE_STATUS.ATTENDING,
  RESPONSE_STATUS.MAYBE,
  RESPONSE_STATUS.DECLINED,
  RESPONSE_STATUS.UNANSWERED,
]

// 응답 종류 옆에 사람 아이콘과 인원수를 함께 보여 준다.
function StatusHeading({
  status,
  count,
}: {
  status: ResponseStatus
  count: number
}) {
  return (
    <h3 className="flex items-center gap-1.5 text-sm font-medium">
      <Users aria-hidden className="size-4 text-muted-foreground" />
      <span>
        {RESPONSE_STATUS_LABELS[status]} {count}
        {EVENT_MESSAGES.ATTENDANCE_COUNT_SUFFIX}
      </span>
    </h3>
  )
}

function StatusGroup({
  status,
  rows,
}: {
  status: ResponseStatus
  rows: ResponseRow[]
}) {
  const members = rows.filter((row) => row.status === status)
  return (
    <div className="flex flex-col gap-2">
      <StatusHeading status={status} count={members.length} />
      {members.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-sm">
          {members.map((row) => (
            <li
              key={row.userId}
              className="flex max-w-full items-center gap-1 break-all rounded-md border px-2 py-1"
            >
              <User
                aria-hidden
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {row.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function UnansweredList({ rows }: { rows: ResponseRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.UNANSWERED_EMPTY}
      </p>
    )
  }
  return (
    <p className="text-sm">{rows.map((row) => row.displayName).join(', ')}</p>
  )
}

function UnansweredSection({
  rows,
  eventId,
  eventTitle,
  canCopy,
}: {
  rows: ResponseRow[]
  eventId: string
  eventTitle: string
  canCopy: boolean
}) {
  return (
    <section className="flex flex-col gap-3 rounded-md border p-3">
      <h3 className="text-sm font-semibold">
        {EVENT_MESSAGES.UNANSWERED_TITLE}
      </h3>
      <UnansweredList rows={rows} />
      {canCopy && rows.length > 0 && (
        <UnansweredCopy
          eventId={eventId}
          eventTitle={eventTitle}
          names={rows.map((row) => row.displayName)}
        />
      )}
    </section>
  )
}

// 참석 명단은 응답별로 나눠 보여 준다. 미응답 목록은 주최자이면서 모임 이벤트일 때만 나온다.
export async function AttendancePanel({
  eventId,
  viewerId,
  repository,
}: AttendancePanelProps) {
  const [attendance, detail] = await Promise.all([
    repository.getAttendance(viewerId, eventId),
    repository.getEventDetail(viewerId, eventId),
  ])
  if (!attendance || !detail) return <AccessDenied />

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">
        {EVENT_MESSAGES.ATTENDANCE_TITLE}
      </h2>
      {STATUS_ORDER.map((status) => (
        <StatusGroup key={status} status={status} rows={attendance.rows} />
      ))}
      {attendance.unanswered && (
        <UnansweredSection
          rows={attendance.unanswered}
          eventId={eventId}
          eventTitle={detail.event.title}
          // 취소된 이벤트는 응답을 바꿀 수 없어 응답 요청 문구를 만들지 않는다
          canCopy={detail.event.status !== EVENT_STATUS.CANCELLED}
        />
      )}
    </section>
  )
}
