import { AccessDenied } from '@/components/access-denied'
import { GroupSection } from '@/components/home/group-section'
import { HomeActionCard } from '@/components/home/home-action-card'
import { TodoSection } from '@/components/home/todo-section'
import { UpcomingSection } from '@/components/home/upcoming-section'
import { LANDING_MESSAGES } from '@/lib/constants/auth-messages'
import { HOME_ACTIONS } from '@/lib/constants/home-actions'
import { SITE_NAME } from '@/lib/constants/site'
import { getRequestContext } from '@/lib/data'

function HomeIntro() {
  return (
    <div className="flex flex-col gap-2 text-center">
      <h1 className="break-keep text-2xl font-bold text-primary">
        {SITE_NAME}
      </h1>
      <p className="break-keep text-sm text-muted-foreground">
        {LANDING_MESSAGES.TAGLINE}
      </p>
    </div>
  )
}

// 내 홈 본문. 데이터는 요청 시점에 읽는다 (Suspense 안에서 렌더링).
export async function HomeContent() {
  const { viewerId, repository } = await getRequestContext()
  const data = await repository.getHomeData(viewerId)
  if (!data) return <AccessDenied />

  return (
    <div className="flex flex-col gap-6">
      <HomeIntro />
      <div className="flex flex-col gap-3">
        {HOME_ACTIONS.map((action) => (
          <HomeActionCard key={action.href} action={action} />
        ))}
      </div>
      <TodoSection todos={data.todos} />
      <UpcomingSection items={data.upcoming} />
      <GroupSection groups={data.groups} />
    </div>
  )
}
