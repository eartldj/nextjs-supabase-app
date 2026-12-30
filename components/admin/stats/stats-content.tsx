import { AdminAccessDenied } from '@/components/admin/admin-access-denied'
import { MetricCard } from '@/components/admin/metric-card'
import { MonthlyChart } from '@/components/admin/stats/monthly-chart'
import { PhaseDistribution } from '@/components/admin/stats/phase-distribution'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { AdminStats } from '@/lib/data/repository'
import { getRequestContext } from '@/lib/data'

function StatsHeader() {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold">{ADMIN_MESSAGES.MENU_STATS}</h1>
      <p className="text-sm text-muted-foreground">
        {ADMIN_MESSAGES.STATS_SUBTITLE}
      </p>
    </header>
  )
}

function StatsCards({ stats }: { stats: AdminStats }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <MetricCard
        label={ADMIN_MESSAGES.STATS_GROUPS}
        value={stats.groupCount}
        unit={ADMIN_MESSAGES.CARD_UNIT_EVENT}
      />
      <MetricCard
        label={ADMIN_MESSAGES.STATS_UNPAID}
        value={stats.unpaidCount}
        unit={ADMIN_MESSAGES.CARD_UNIT_EVENT}
      />
    </section>
  )
}

// 통계 분석 본문. 관리자가 아니면 저장소가 null을 돌려주므로 안내만 보인다.
export async function StatsContent() {
  const { viewerId, repository } = await getRequestContext()
  const stats = await repository.getAdminStats(viewerId)
  if (!stats) return <AdminAccessDenied />

  return (
    <div className="flex flex-col gap-6">
      <StatsHeader />
      <StatsCards stats={stats} />
      <section className="grid grid-cols-1 gap-6 rounded-lg border bg-background p-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonthlyChart points={stats.monthly} />
        </div>
        <PhaseDistribution counts={stats.phaseCounts} />
      </section>
    </div>
  )
}
