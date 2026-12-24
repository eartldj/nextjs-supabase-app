import { Card, CardContent } from '@/components/ui/card'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'

// 전월 대비 증감률. 기준 값이 없으면 '-'를 보여 준다.
function DeltaText({ percent }: { percent: number | null }) {
  if (percent === null) {
    return (
      <span className="text-xs text-muted-foreground">
        {ADMIN_MESSAGES.DELTA_PREFIX} {ADMIN_MESSAGES.DELTA_NONE}
      </span>
    )
  }
  const sign = percent > 0 ? '+' : ''
  const tone =
    percent >= 0
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400'
  return (
    <span className={`text-xs ${tone}`}>
      {ADMIN_MESSAGES.DELTA_PREFIX} {sign}
      {percent}%
    </span>
  )
}

export type MetricCardProps = {
  label: string
  value: number
  unit: string
  deltaPercent?: number | null
}

// 집계 카드 한 장. 증감률은 전월 대비가 있는 카드에만 넣는다.
export function MetricCard({
  label,
  value,
  unit,
  deltaPercent,
}: MetricCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-3xl font-semibold">
          {value}
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            {unit}
          </span>
        </span>
        {deltaPercent !== undefined && <DeltaText percent={deltaPercent} />}
      </CardContent>
    </Card>
  )
}
