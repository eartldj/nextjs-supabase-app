import { CalendarDays, Users, type LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { formatKoreanDate } from '@/lib/format-datetime'

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-5 text-muted-foreground"
      />
      <div>
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  )
}

export function GroupInfoCard({
  createdAt,
  memberCount,
}: {
  createdAt: string
  memberCount: number
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <dl className="flex flex-col gap-4">
          <InfoRow
            icon={CalendarDays}
            label={GROUP_MESSAGES.CREATED_AT_LABEL}
            value={formatKoreanDate(createdAt)}
          />
          <InfoRow
            icon={Users}
            label={GROUP_MESSAGES.MEMBER_COUNT_LABEL}
            value={`${memberCount}${GROUP_MESSAGES.MEMBER_COUNT_UNIT}`}
          />
        </dl>
      </CardContent>
    </Card>
  )
}
