import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { barPercent, maxOf } from '@/lib/admin/chart'
import type { AdminMonthlyPoint } from '@/lib/data/repository'

const BAR_AREA_CLASS = 'flex h-48 items-end gap-2'
const USER_BAR_CLASS = 'w-full rounded-t bg-blue-500'
const EVENT_BAR_CLASS = 'w-full rounded-t bg-emerald-500'

function MonthColumn({
  point,
  max,
}: {
  point: AdminMonthlyPoint
  max: number
}) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end gap-2">
      <div className="flex h-full w-full items-end gap-1">
        <div
          title={`${ADMIN_MESSAGES.STATS_MONTHLY_USERS} ${point.users}`}
          className={USER_BAR_CLASS}
          style={{ height: `${barPercent(point.users, max)}%` }}
        />
        <div
          title={`${ADMIN_MESSAGES.STATS_MONTHLY_EVENTS} ${point.events}`}
          className={EVENT_BAR_CLASS}
          style={{ height: `${barPercent(point.events, max)}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground">{point.label}</span>
    </div>
  )
}

// 최근 6개월 가입과 이벤트 생성 수를 막대로 보여 준다. 두 값은 같은 기준 높이를 쓴다.
export function MonthlyChart({ points }: { points: AdminMonthlyPoint[] }) {
  const max = maxOf(points.flatMap((point) => [point.users, point.events]))
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">
          {ADMIN_MESSAGES.STATS_MONTHLY_TITLE}
        </h2>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-blue-500" />
            {ADMIN_MESSAGES.STATS_MONTHLY_USERS}
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-emerald-500" />
            {ADMIN_MESSAGES.STATS_MONTHLY_EVENTS}
          </span>
        </div>
      </div>
      <div className={BAR_AREA_CLASS}>
        {points.map((point) => (
          <MonthColumn key={point.label} point={point} max={max} />
        ))}
      </div>
    </section>
  )
}
