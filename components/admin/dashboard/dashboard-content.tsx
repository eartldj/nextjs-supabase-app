import { AdminAccessDenied } from '@/components/admin/admin-access-denied'
import { MetricCard } from '@/components/admin/metric-card'
import { RecentEventsCard } from '@/components/admin/dashboard/recent-events-card'
import { RecentUsersCard } from '@/components/admin/dashboard/recent-users-card'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { AdminCards } from '@/lib/data/repository'
import { getRequestContext } from '@/lib/data'

function DashboardHeader() {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold">
        {ADMIN_MESSAGES.MENU_DASHBOARD}
      </h1>
      <p className="text-sm text-muted-foreground">
        {ADMIN_MESSAGES.DASHBOARD_SUBTITLE}
      </p>
    </header>
  )
}

// 집계 카드 4장. 진행 중 이벤트는 전월 대비를 보이지 않는다 (과거 상태 기록이 없어 계산할 수 없음).
function MetricGrid({ cards }: { cards: AdminCards }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label={ADMIN_MESSAGES.CARD_TOTAL_EVENTS}
        value={cards.totalEvents.value}
        unit={ADMIN_MESSAGES.CARD_UNIT_EVENT}
        deltaPercent={cards.totalEvents.deltaPercent}
      />
      <MetricCard
        label={ADMIN_MESSAGES.CARD_TOTAL_USERS}
        value={cards.totalUsers.value}
        unit={ADMIN_MESSAGES.CARD_UNIT_USER}
        deltaPercent={cards.totalUsers.deltaPercent}
      />
      <MetricCard
        label={ADMIN_MESSAGES.CARD_ONGOING_EVENTS}
        value={cards.ongoingEvents}
        unit={ADMIN_MESSAGES.CARD_UNIT_EVENT}
      />
      <MetricCard
        label={ADMIN_MESSAGES.CARD_NEW_EVENTS}
        value={cards.newEventsThisMonth.value}
        unit={ADMIN_MESSAGES.CARD_UNIT_EVENT}
        deltaPercent={cards.newEventsThisMonth.deltaPercent}
      />
    </section>
  )
}

// 대시보드 본문. 관리자가 아니면 저장소가 null을 돌려주므로 안내만 보인다.
export async function DashboardContent() {
  const { viewerId, repository } = await getRequestContext()
  const data = await repository.getAdminDashboard(viewerId)
  if (!data) return <AdminAccessDenied />

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader />
      <MetricGrid cards={data.cards} />
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RecentEventsCard events={data.recentEvents} />
        <RecentUsersCard users={data.recentUsers} />
      </section>
    </div>
  )
}
