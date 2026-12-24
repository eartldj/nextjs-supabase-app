import { AccessDenied } from '@/components/access-denied'
import { UnansweredCopy } from '@/components/event/unanswered-copy'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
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
      <h3 className="text-sm font-medium">
        {RESPONSE_STATUS_LABELS[status]} {members.length}
        {EVENT_MESSAGES.ATTENDANCE_COUNT_SUFFIX}
      </h3>
      {members.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-sm">
          {members.map((row) => (
            <li
              key={row.userId}
              className="max-w-full break-all rounded-md border px-2 py-1"
            >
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
}: {
  rows: ResponseRow[]
  eventId: string
  eventTitle: string
}) {
  return (
    <section className="flex flex-col gap-3 rounded-md border p-3">
      <h3 className="text-sm font-semibold">
        {EVENT_MESSAGES.UNANSWERED_TITLE}
      </h3>
      <UnansweredList rows={rows} />
      {rows.length > 0 && (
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
        />
      )}
    </section>
  )
}
