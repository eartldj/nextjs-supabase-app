import { CalendarDays, Users } from 'lucide-react'

import { InfoRow } from '@/components/info-row'
import { Card, CardContent } from '@/components/ui/card'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { formatKoreanDate } from '@/lib/format-datetime'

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
