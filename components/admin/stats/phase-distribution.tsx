import { barPercent, maxOf } from '@/lib/admin/chart'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { EVENT_PHASE, type EventPhase } from '@/lib/constants/status'

const ROWS: { phase: EventPhase; label: string; barClass: string }[] = [
  {
    phase: EVENT_PHASE.UPCOMING,
    label: ADMIN_MESSAGES.STATS_STATUS_UPCOMING,
    barClass: 'bg-blue-500',
  },
  {
    phase: EVENT_PHASE.PAST,
    label: ADMIN_MESSAGES.STATS_STATUS_PAST,
    barClass: 'bg-muted-foreground',
  },
  {
    phase: EVENT_PHASE.CANCELLED,
    label: ADMIN_MESSAGES.STATS_STATUS_CANCELLED,
    barClass: 'bg-red-500',
  },
]

function PhaseRow({
  label,
  count,
  percent,
  barClass,
}: {
  label: string
  count: number
  percent: number
  barClass: string
}) {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {count}
          {ADMIN_MESSAGES.CARD_UNIT_EVENT}
        </span>
      </div>
      <div className="h-2 w-full rounded bg-muted">
        <div
          className={`h-2 rounded ${barClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </li>
  )
}

// 이벤트 단계별 개수를 가로 막대로 보여 준다.
export function PhaseDistribution({
  counts,
}: {
  counts: Record<EventPhase, number>
}) {
  const max = maxOf(ROWS.map((row) => counts[row.phase]))
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">
        {ADMIN_MESSAGES.STATS_STATUS_TITLE}
      </h2>
      <ul className="flex flex-col gap-4">
        {ROWS.map((row) => (
          <PhaseRow
            key={row.phase}
            label={row.label}
            count={counts[row.phase]}
            percent={barPercent(counts[row.phase], max)}
            barClass={row.barClass}
          />
        ))}
      </ul>
    </section>
  )
}
