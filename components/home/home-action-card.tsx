import Link from 'next/link'

import { Card, CardContent } from '@/components/ui/card'
import type { HomeAction } from '@/lib/constants/home-actions'

// 아이콘, 제목, 한 줄 설명을 가운데 정렬로 보여 주는 이동 버튼 카드
export function HomeActionCard({ action }: { action: HomeAction }) {
  const { Icon, title, description, href } = action
  return (
    <Link href={href} className="block rounded-xl hover:bg-accent/50">
      <Card>
        <CardContent className="flex flex-col items-center gap-2 p-5 text-center">
          <Icon aria-hidden className="size-8 text-primary" />
          <h2 className="break-keep text-base font-semibold">{title}</h2>
          <p className="break-keep text-sm text-muted-foreground">
            {description}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
