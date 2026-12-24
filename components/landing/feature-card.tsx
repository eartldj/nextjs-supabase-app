import { Card, CardContent } from '@/components/ui/card'
import type { LandingFeature } from '@/lib/constants/landing'

// 아이콘, 제목, 한 줄 설명을 가운데 정렬로 보여 주는 기능 소개 카드
export function FeatureCard({ feature }: { feature: LandingFeature }) {
  const { Icon, title, description } = feature
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 p-5 text-center">
        <Icon aria-hidden className="size-8 text-primary" />
        <h2 className="break-keep text-base font-semibold">{title}</h2>
        <p className="break-keep text-sm text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  )
}
